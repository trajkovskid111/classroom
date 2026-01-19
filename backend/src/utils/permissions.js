const { UnauthorizedError, ForbiddenError } = require('./customErrors');

/**
 * Permission definitions for different roles
 */
const permissions = {
  professor: {
    classroom: ['create', 'read', 'update', 'delete', 'manage_students'],
    assignment: ['create', 'read', 'update', 'delete', 'publish', 'grade'],
    submission: ['read', 'grade', 'comment'],
    announcement: ['create', 'read', 'update', 'delete'],
    analytics: ['read']
  },
  student: {
    classroom: ['read', 'join', 'leave'],
    assignment: ['read'],
    submission: ['create', 'read', 'update', 'delete_own'],
    announcement: ['read'],
    analytics: []
  }
};

/**
 * Check if user has permission
 */
const hasPermission = (userRole, resource, action) => {
  const rolePermissions = permissions[userRole];

  if (!rolePermissions) {
    return false;
  }

  const resourcePermissions = rolePermissions[resource];

  if (!resourcePermissions) {
    return false;
  }

  return resourcePermissions.includes(action);
};

/**
 * Check multiple permissions
 */
const hasAllPermissions = (userRole, checks) => {
  return checks.every(({ resource, action }) =>
    hasPermission(userRole, resource, action)
  );
};

/**
 * Check if has any of the permissions
 */
const hasAnyPermission = (userRole, checks) => {
  return checks.some(({ resource, action }) =>
    hasPermission(userRole, resource, action)
  );
};

/**
 * Middleware to check permission
 */
const requirePermission = (resource, action) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new UnauthorizedError('Authentication required');
    }

    if (!hasPermission(req.user.role, resource, action)) {
      throw new ForbiddenError(
        `You don't have permission to ${action} ${resource}`
      );
    }

    next();
  };
};

module.exports = {
  permissions,
  hasPermission,
  hasAllPermissions,
  hasAnyPermission,
  requirePermission
};