const request = require('supertest');
const app = require('../server');
const User = require('../models/User');

describe('Authentication', () => {
  beforeEach(async () => {
    // Clean up before each test to ensure isolation
    await User.deleteMany({});
  });

  describe('POST /api/v1/auth/register', () => {
    test('should register a new user', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
      expect(res.body.data).toHaveProperty('refreshToken');
      expect(res.body.data.user.email).toBe(userData.email);
    });

    test('should not register user with existing email', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      await User.create(userData);

      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(userData);

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/v1/auth/login', () => {
    test('should login with valid credentials', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      await User.create(userData);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: userData.email,
          password: userData.password
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('accessToken');
    });

    test('should not login with invalid password', async () => {
      const timestamp = Date.now();
      const userData = {
        email: `test${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Doe',
        role: 'student'
      };

      await User.create(userData);

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: userData.email,
          password: 'wrongpassword'
        });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });
});