const User = require('../models/User');
const { NotFoundError, ConflictError, UnauthorizedError } = require('../utils/customErrors');
const { publicUserDTO, authUserDTO } = require('../utils/userDTO');

class UserService {
  /**
   * Create new user
   */
  async createUser(userData) {
    // Check if user already exists
    const existingUser = await User.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    const user = await User.create(userData);
    return authUserDTO(user);
  }

  /**
   * Find user by ID
   */
  async findUserById(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return authUserDTO(user);
  }

  /**
   * Find user by email
   */
  async findUserByEmail(email) {
    const user = await User.findByEmail(email);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return authUserDTO(user);
  }

  /**
   * Update user profile
   */
  async updateUser(userId, updateData) {
    // Prevent updating sensitive fields
    delete updateData.password;
    delete updateData.role;
    delete updateData.isActive;

    const user = await User.findByIdAndUpdate(
      userId,
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return authUserDTO(user);
  }

  /**
   * Change user password
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Verify current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new UnauthorizedError('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    return { message: 'Password changed successfully' };
  }

  /**
   * Delete user (soft delete)
   */
  async deleteUser(userId) {
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return { message: 'User deleted successfully' };
  }

  /**
   * Get all users with filters
   */
  async getAllUsers(filters = {}) {
    const { role, isActive, page = 1, limit = 10 } = filters;

    const query = {};
    if (role) query.role = role;
    if (isActive !== undefined) query.isActive = isActive;

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');

    const total = await User.countDocuments(query);

    return {
      users: users.map(publicUserDTO),
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalItems: total,
        itemsPerPage: limit
      }
    };
  }

  /**
   * Get users by role
   */
  async getUsersByRole(role) {
    const users = await User.findByRole(role);
    return users.map(publicUserDTO);
  }
}

module.exports = new UserService();