/**
 * Format user object for public response (exclude sensitive data)
 */
const publicUserDTO = (user) => {
  return {
    id: user._id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    role: user.role,
    avatar: user.avatar,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt
  };
};

/**
 * Format user object for authenticated response
 */
const authUserDTO = (user) => {
  return {
    id: user._id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    role: user.role,
    avatar: user.avatar,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    lastLogin: user.lastLogin,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

/**
 * Format user object for admin response (include more details)
 */
const adminUserDTO = (user) => {
  return {
    id: user._id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    role: user.role,
    avatar: user.avatar,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    lastLogin: user.lastLogin,
    passwordChangedAt: user.passwordChangedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
};

/**
 * Format minimal user info for references
 */
const minimalUserDTO = (user) => {
  return {
    id: user._id,
    fullName: user.fullName,
    role: user.role,
    avatar: user.avatar
  };
};

module.exports = {
  publicUserDTO,
  authUserDTO,
  adminUserDTO,
  minimalUserDTO
};