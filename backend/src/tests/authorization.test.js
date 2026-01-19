const request = require('supertest');
const app = require('../server');
const User = require('../models/User');

describe('Authorization Middleware', () => {
  let professorToken, studentToken;

  beforeEach(async () => {
    // Clean up and create fresh users for each test
    await User.deleteMany({});

    const timestamp = Date.now();

    // Register professor
    const professorRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: `professor${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'John',
        lastName: 'Professor',
        role: 'professor'
      });

    professorToken = professorRes.body.data.accessToken;

    // Register student
    const studentRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: `student${timestamp}@example.com`,
        password: 'Test123!',
        firstName: 'Jane',
        lastName: 'Student',
        role: 'student'
      });

    studentToken = studentRes.body.data.accessToken;
  });

  describe('Protected Routes', () => {
    test('should deny access without token', async () => {
      const res = await request(app).get('/api/v1/auth/me');

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test('should allow access with valid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test('should deny access with invalid token', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res.statusCode).toBe(401);
    });
  });

  describe('Role-Based Access', () => {
    test('professor should access professor-only routes', async () => {
      const res = await request(app)
        .get('/api/v1/example/professor-only')
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
    });

    test('student should not access professor-only routes', async () => {
      const res = await request(app)
        .get('/api/v1/example/professor-only')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test('student should access student-only routes', async () => {
      const res = await request(app)
        .get('/api/v1/example/student-only')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
    });
  });
});