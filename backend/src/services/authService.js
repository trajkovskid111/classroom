const User = require('../models/User');
const { generateTokens } = require('../utils/jwtUtils');
const {
  UnauthorizedError,
  ConflictError,
  BadRequestError
} = require('../utils/customErrors');
const { authUserDTO } = require('../utils/userDTO');
const emailService = require('./emailService');

class AuthService {
  /**
   * Register new user
   */
  async register(userData) {
    const { email, password, firstName, lastName, role } = userData;

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Create user
    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role
    });

    // Generate tokens
    const tokens = generateTokens(user._id);

    // Send welcome email (don't await to avoid blocking)
    emailService.sendWelcomeEmail(user).catch(err => {
      console.error('Failed to send welcome email:', err);
    });

    return {
      user: authUserDTO(user),
      ...tokens
    };
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Find user with password field
    const user = await User.findOne({ email: email.toLowerCase() })
      .select('+password');

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check if user is active
    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    await user.updateLastLogin();

    // Generate tokens
    const tokens = generateTokens(user._id);

    return {
      user: authUserDTO(user),
      ...tokens
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken) {
    const { verifyRefreshToken } = require('../utils/jwtUtils');

    // Verify refresh token
    const decoded = verifyRefreshToken(refreshToken);

    // Find user
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    // Generate new access token
    const { generateAccessToken } = require('../utils/jwtUtils');
    const accessToken = generateAccessToken(user._id);

    return { accessToken };
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email) {
    const user = await User.findByEmail(email);
    if (!user) {
      // Don't reveal if email exists
      return { message: 'If email exists, reset link has been sent' };
    }

    // Generate reset token
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    // Send reset email
    try {
      await emailService.sendPasswordResetEmail(user, resetToken);
      return { message: 'Password reset email sent' };
    } catch (error) {
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save({ validateBeforeSave: false });
      throw new Error('Failed to send password reset email');
    }
  }

  /**
   * Reset password
   */
  async resetPassword(resetToken, newPassword) {
    const crypto = require('crypto');

    // Hash token
    const hashedToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Find user with valid token
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() }
    });

    if (!user) {
      throw new BadRequestError('Invalid or expired reset token');
    }

    // Set new password
    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return { message: 'Password reset successful' };
  }

  /**
   * Verify email
   */
  async verifyEmail(verificationToken) {
    const crypto = require('crypto');

    // Hash token
    const hashedToken = crypto
      .createHash('sha256')
      .update(verificationToken)
      .digest('hex');

    // Find user with valid token
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() }
    });

    if (!user) {
      throw new BadRequestError('Invalid or expired verification token');
    }

    // Mark email as verified
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return { message: 'Email verified successfully' };
  }

  /**
   * Get current user
   */
  async getCurrentUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      throw new UnauthorizedError('User not found');
    }
    return authUserDTO(user);
  }
}

module.exports = new AuthService();