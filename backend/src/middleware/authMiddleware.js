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
    throw new UnauthorizedError('Not authorized to access this route');
  }

  try {
    // Verify token
    const decoded = verifyAccessToken(token);

    // Get user from token
    const user = await User.findById(decoded.id);

    if (!user) {
      throw new UnauthorizedError('No user found with this token');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedError('User account is deactivated');
    }

    // Check if password was changed after token was issued
    if (user.changedPasswordAfter(decoded.iat)) {
      throw new UnauthorizedError('User recently changed password. Please log in again');
    }

    // Add user to request
    req.user = user;
    next();
  } catch (error) {
    throw new UnauthorizedError('Not authorized to access this route');
  }
});

/**
 * Restrict to specific roles
 */
const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw new ForbiddenError('You do not have permission to perform this action');
    }

    next();
  };
};

/**
 * Restrict to professors only
 */
const professorOnly = restrictTo('professor');

/**
 * Restrict to students only
 */
const studentOnly = restrictTo('student');

module.exports = {
  protect,
  restrictTo,
  professorOnly,
  studentOnly
};