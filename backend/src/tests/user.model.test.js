const User = require('../models/User');

describe('User Model', () => {
  beforeEach(async () => {
    // Clean up before each test to ensure isolation
    await User.deleteMany({});
  });

  describe('User Creation', () => {
    test('should create a valid user', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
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
      const timestamp = Date.now();
      const userData = {
        email: `duplicate${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      // Create first user
      const user1 = await User.create(userData);
      expect(user1.email).toBe(userData.email);

      // Try to create second user with same email - should fail
      try {
        await User.create(userData);
        // If we get here, the unique constraint didn't work
        fail('Expected duplicate email to throw an error');
      } catch (error) {
        // This is expected - duplicate key error
        expect(error).toBeDefined();
      }
    });

    test('should not create user without required fields', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`
        // Missing required fields
      };

      await expect(User.create(userData)).rejects.toThrow();
    });

    test('should not create user with invalid email', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `invalid${timestamp}`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      await expect(User.create(userData)).rejects.toThrow();
    });

    test('should not create user with invalid role', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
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
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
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
      const timestamp = Date.now();
      const password = 'Test123!';
      const user = await User.create({
        email: `test${timestamp}@example.com`,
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
      const timestamp = Date.now();
      const user = await User.create({
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      expect(user.fullName).toBe('John Doe');
    });

    test('should find user by email', async () => {
      const timestamp = Date.now();
      await User.create({
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      const user = await User.findByEmail(`test${timestamp}@example.com`);
      expect(user).toBeTruthy();
      expect(user.email).toBe(`test${timestamp}@example.com`);
    });

    test('should find users by role', async () => {
      const timestamp = Date.now();
      await User.create({
        email: `student${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      });

      await User.create({
        email: `professor${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'professor'
      });

      const students = await User.findByRole('student');
      expect(students.length).toBeGreaterThanOrEqual(1);
      const student = students.find(s => s.email === `student${timestamp}@example.com`);
      expect(student).toBeTruthy();
      expect(student.role).toBe('student');
    });
  });
});