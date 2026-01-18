const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const connectDB = require('../config/database');
const { closeDatabase, clearDatabase } = require('../utils/dbUtils');

describe('Authentication', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    try {
      await clearDatabase();
    } catch (error) {
      // Ignore clearDatabase errors in non-test environments
      console.log('Clear database skipped:', error.message);
    }
    await closeDatabase();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  describe('POST /api/v1/auth/register', () => {
    test('should register a new user', async () => {
      const userData = {
        email: 'test@example.com',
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
      const userData = {
        email: 'test@example.com',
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
      const userData = {
        email: 'test@example.com',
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
      const userData = {
        email: 'test@example.com',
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