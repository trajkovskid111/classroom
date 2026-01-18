const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

describe('User Model', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  describe('User Creation', () => {
    test('should create a valid user', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      const user = await User.create(userData);

      expect(user.email).toBe(userData.email);
      expect(user.firstName).toBe(userData.firstName);
      expect(user.role).toBe(userData.role);
      expect(user.password).not.toBe(userData.password); // Should be hashed
    });

    test('should not create user with duplicate email', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      await User.create(userData);

      await expect(User.create(userData)).rejects.toThrow();
    });

    test('should not create user without required fields', async () => {
      const userData = {
        email: 'test@example.com'
        // Missing required fields
      };

      await expect(User.create(userData)).rejects.toThrow();
    });

    test('should not create user with invalid email', async () => {
      const userData = {
        email: 'invalid-email',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      await expect(User.create(userData)).rejects.toThrow();
    });

    test('should not create user with invalid role', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'admin' // Invalid role
      };

      await expect(User.create(userData)).rejects.toThrow();
    });
  });

  describe('Password Handling', () => {
    test('should hash password before saving', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      const user = await User.create(userData);
      expect(user.password).not.toBe(userData.password);
      expect(user.password).toMatch(/^\$2[aby]\$.{56}$/); // bcrypt hash format
    });

    test('should compare password correctly', async () => {
      const password = 'Test123!';
      const user = await User.create({
        email: 'test@example.com',
        password,
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      const userWithPassword = await User.findById(user._id).select('+password');
      const isMatch = await userWithPassword.comparePassword(password);
      expect(isMatch).toBe(true);

      const isNotMatch = await userWithPassword.comparePassword('wrongpassword');
      expect(isNotMatch).toBe(false);
    });
  });

  describe('User Methods', () => {
    test('should return full name virtual', async () => {
      const user = await User.create({
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      expect(user.fullName).toBe('John Doe');
    });

    test('should find user by email', async () => {
      await User.create({
        email: 'test@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      const user = await User.findByEmail('test@example.com');
      expect(user).toBeTruthy();
      expect(user.email).toBe('test@example.com');
    });

    test('should find users by role', async () => {
      await User.create({
        email: 'student@example.com',
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      await User.create({
        email: 'professor@example.com',
        password: 'Test123!',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'professor'
      });

      const students = await User.findByRole('student');
      expect(students).toHaveLength(1);
      expect(students[0].role).toBe('student');
    });
  });
});