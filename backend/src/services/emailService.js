const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    // Check if SMTP credentials are provided
    const hasCredentials = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD;

    if (hasCredentials) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: process.env.SMTP_PORT || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASSWORD
        }
      });
    } else {
      console.log('⚠️  SMTP credentials not provided. Emails will be logged to console instead.');
      this.transporter = null;
    }
  }

  /**
   * Send email
   */
  async sendEmail({ to, subject, html, text }) {
    try {
      // If no transporter (no credentials), log the email instead
      if (!this.transporter) {
        console.log('\n📧 EMAIL WOULD BE SENT:');
        console.log('='.repeat(50));
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Text: ${text}`);
        console.log(`HTML: ${html}`);
        console.log('='.repeat(50));
        return { messageId: 'logged-to-console', logged: true };
      }

      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        html
      });

      console.log('Email sent: %s', info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(user) {
    const subject = 'Welcome to Classroom Management System';
    const html = `
      <h1>Welcome ${user.firstName}!</h1>
      <p>Thank you for registering as a ${user.role}.</p>
      <p>You can now log in and start using the platform.</p>
      <br>
      <p>Best regards,</p>
      <p>Classroom Management Team</p>
    `;
    const text = `Welcome ${user.firstName}! Thank you for registering as a ${user.role}.`;

    return this.sendEmail({ to: user.email, subject, html, text });
  }

  /**
   * Send email verification
   */
  async sendVerificationEmail(user, verificationToken) {
    const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}`;
    const subject = 'Verify Your Email';
    const html = `
      <h1>Email Verification</h1>
      <p>Hi ${user.firstName},</p>
      <p>Please verify your email address by clicking the link below:</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>This link will expire in 24 hours.</p>
      <p>If you didn't create an account, please ignore this email.</p>
      <br>
      <p>Best regards,</p>
      <p>Classroom Management Team</p>
    `;
    const text = `Hi ${user.firstName}, Please verify your email: ${verificationUrl}`;

    return this.sendEmail({ to: user.email, subject, html, text });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(user, resetToken) {
    const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
    const subject = 'Password Reset Request';
    const html = `
      <h1>Password Reset</h1>
      <p>Hi ${user.firstName},</p>
      <p>You requested to reset your password. Click the link below:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>This link will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <br>
      <p>Best regards,</p>
      <p>Classroom Management Team</p>
    `;
    const text = `Hi ${user.firstName}, Reset your password: ${resetUrl}`;

    return this.sendEmail({ to: user.email, subject, html, text });
  }
}

module.exports = new EmailService();