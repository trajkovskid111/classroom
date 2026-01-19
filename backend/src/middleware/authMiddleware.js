const { verifyAccessToken } = require('../utils/jwtUtils');
const User = require('../models/User');
const { UnauthorizedError, ForbiddenError } = require('../utils/customErrors');
const asyncHandler = require('./asyncHandler');

/**
 * Protect routes - require authentication
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new UnauthorizedError('Not authorized to access this route. Please log in.');
  }

  try {
    // Verify token
    const decoded = verifyAccessToken(token);

    // Get user from token
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedError('User account is deactivated');
    }

    // Check if user changed password after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      throw new UnauthorizedError('User recently changed password. Please log in again.');
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      throw error;
    }
    throw new UnauthorizedError('Not authorized to access this route');
  }
});

/**
 * Restrict to specific roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError('Please log in first');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError(
        `User role '${req.user.role}' is not authorized to access this route`
      );
    }

    next();
  };
};

/**
 * Professor only middleware
 */
const professorOnly = restrictTo('professor');

/**
 * Student only middleware
 */
const studentOnly = restrictTo('student');

/**
 * Check if user owns resource
 */
const checkOwnership = (resourceField = 'user') => {
  return asyncHandler(async (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError('Please log in first');
    }

    // For professors, allow access to all resources
    if (req.user.role === 'professor') {
      return next();
    }

    // Check if resource exists and user owns it
    const resource = req.resource || req.body;

    if (!resource) {
      throw new ForbiddenError('Resource not found');
    }

    const ownerId = resource[resourceField]?.toString() || resource[resourceField];

    if (ownerId !== req.user.id.toString()) {
      throw new ForbiddenError('Not authorized to access this resource');
    }

    next();
  });
};

/**
 * Optional authentication - attach user if token exists but don't require it
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id).select('-password');

      if (user && user.isActive) {
        req.user = user;
      }
    } catch (error) {
      // Token invalid but that's ok for optional auth
      console.log('Optional auth: Invalid token');
    }
  }

  next();
});

module.exports = {
  protect,
  restrictTo,
  professorOnly,
  studentOnly,
  checkOwnership,
  optionalAuth
};