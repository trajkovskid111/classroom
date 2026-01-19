const User = require('../models/User');
const { SuccessResponse } = require('../utils/responseFormatter');
const { NotFoundError, BadRequestError } = require('../utils/customErrors');
const asyncHandler = require('../middleware/asyncHandler');

/**
 * Get all users (admin/professor only)
 */
exports.getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');
  new SuccessResponse('Users retrieved successfully', users).send(res);
});

/**
 * Get single user
 */
exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');

  if (!user) {
    throw new NotFoundError('User not found');
  }

  new SuccessResponse('User retrieved successfully', user).send(res);
});

/**
 * Update current user
 */
exports.updateMe = asyncHandler(async (req, res) => {
  // Prevent password updates through this route
  if (req.body.password) {
    throw new BadRequestError('This route is not for password updates');
  }

  const allowedFields = ['firstName', 'lastName', 'avatar'];
  const updates = {};

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true
  }).select('-password');

  new SuccessResponse('User updated successfully', user).send(res);
});

/**
 * Change password
 */
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // Get user with password
  const user = await User.findById(req.user.id).select('+password');

  // Check current password
  if (!(await user.comparePassword(currentPassword))) {
    throw new BadRequestError('Current password is incorrect');
  }

  // Update password
  user.password = newPassword;
  await user.save();

  new SuccessResponse('Password changed successfully').send(res);
});

/**
 * Update user (admin/professor only)
 */
exports.updateUser = asyncHandler(async (req, res) => {
  const allowedFields = ['firstName', 'lastName', 'role', 'isActive', 'avatar'];
  const updates = {};

  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  const user = await User.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  }).select('-password');

  if (!user) {
    throw new NotFoundError('User not found');
  }

  new SuccessResponse('User updated successfully', user).send(res);
});

/**
 * Delete user (admin/professor only)
 */
exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    throw new NotFoundError('User not found');
  }

  await User.findByIdAndDelete(req.params.id);

  new SuccessResponse('User deleted successfully').send(res);
});