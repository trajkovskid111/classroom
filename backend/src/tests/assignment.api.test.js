const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const Assignment = require('../models/Assignment');
const { generateAccessToken } = require('../utils/jwtUtils');
const connectDB = require('../config/database');
const { closeDatabase, clearDatabase } = require('../utils/dbUtils');

describe('Assignment API - Professor Features', () => {
  let professorToken, studentToken, professor, student, classroom, assignment;

  beforeAll(async () => {
    await connectDB();

    professor = await User.create({
      email: 'prof@test.com',
      password: 'Test123!',
      firstName: 'Prof',
      lastName: 'Test',
      role: 'professor'
    });
    professorToken = generateAccessToken(professor._id);

    student = await User.create({
      email: 'student@test.com',
      password: 'Test123!',
      firstName: 'Student',
      lastName: 'Test',
      role: 'student'
    });
    studentToken = generateAccessToken(student._id);

    classroom = await Classroom.create({
      name: 'Test Classroom',
      section: 'CS101-A',
      subject: 'Computer Science',
      owner: professor._id
    });
  });

  afterEach(async () => {
    await Assignment.deleteMany({});
  });

  afterAll(async () => {
    await clearDatabase();
    await closeDatabase();
  });

  describe('POST /api/v1/assignments', () => {
    test('professor should create assignment', async () => {
      const res = await request(app)
        .post('/api/v1/assignments')
        .set('Authorization', `Bearer ${professorToken}`)
        .send({
          title: 'Test Assignment',
          description: 'This is a test assignment',
          classroom: classroom._id,
          dueDate: '2026-02-01T23:59:59Z',
          points: 100
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Test Assignment');
      expect(res.body.data.classroom).toBe(classroom._id.toString());
      expect(res.body.data.status).toBe('draft');

      assignment = res.body.data;
    });

    test('should fail without required fields', async () => {
      const res = await request(app)
        .post('/api/v1/assignments')
        .set('Authorization', `Bearer ${professorToken}`)
        .send({
          description: 'Missing title and classroom'
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    test('student should not create assignment', async () => {
      const res = await request(app)
        .post('/api/v1/assignments')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Student Assignment',
          classroom: classroom._id
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/classrooms/:classroomId/assignments', () => {
    beforeEach(async () => {
      assignment = await Assignment.create({
        title: 'Test Assignment',
        classroom: classroom._id,
        createdBy: professor._id
      });
    });

    test('professor should get classroom assignments', async () => {
      const res = await request(app)
        .get(`/api/v1/classrooms/${classroom._id}/assignments`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].title).toBe('Test Assignment');
    });

    test('student should not access professor assignments endpoint', async () => {
      const res = await request(app)
        .get(`/api/v1/classrooms/${classroom._id}/assignments`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/v1/assignments/:id', () => {
    beforeEach(async () => {
      assignment = await Assignment.create({
        title: 'Test Assignment',
        classroom: classroom._id,
        createdBy: professor._id
      });
    });

    test('professor should get assignment details', async () => {
      const res = await request(app)
        .get(`/api/v1/assignments/${assignment._id}`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Test Assignment');
      expect(res.body.data.classroom._id).toBe(classroom._id.toString());
    });
  });

  describe('PATCH /api/v1/assignments/:id/publish', () => {
    beforeEach(async () => {
      assignment = await Assignment.create({
        title: 'Test Assignment',
        classroom: classroom._id,
        createdBy: professor._id
      });
    });

    test('professor should publish assignment', async () => {
      const res = await request(app)
        .patch(`/api/v1/assignments/${assignment._id}/publish`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('published');
      expect(res.body.data.publishedAt).toBeDefined();
    });
  });

  describe('GET /api/v1/classrooms/:classroomId/topics', () => {
    beforeEach(async () => {
      await Assignment.create({
        title: 'Assignment 1',
        topic: 'JavaScript',
        classroom: classroom._id,
        createdBy: professor._id
      });
      await Assignment.create({
        title: 'Assignment 2',
        topic: 'React',
        classroom: classroom._id,
        createdBy: professor._id
      });
    });

    test('professor should get topics', async () => {
      const res = await request(app)
        .get(`/api/v1/classrooms/${classroom._id}/topics`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toContain('JavaScript');
      expect(res.body.data).toContain('React');
    });
  });
});