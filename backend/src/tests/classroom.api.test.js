const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const { generateAccessToken } = require('../utils/jwtUtils');
const connectDB = require('../config/database');
const { closeDatabase, clearDatabase } = require('../utils/dbUtils');

describe('Classroom API - Professor Features', () => {
  let professorToken, studentToken, professor, student;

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
  });

  afterEach(async () => {
    await Classroom.deleteMany({});
  });

  afterAll(async () => {
    await clearDatabase();
    await closeDatabase();
  });

  describe('POST /api/v1/classrooms', () => {
    test('professor should create classroom', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${professorToken}`)
        .send({
          name: 'Test Classroom',
          section: 'CS101-A',
          subject: 'Computer Science'
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Test Classroom');
      expect(res.body.data.inviteCode).toBeDefined();
    });

    test('student should not create classroom', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ name: 'Test' });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('GET /api/v1/classrooms', () => {
    beforeEach(async () => {
      await Classroom.create({
        name: 'Classroom 1',
        owner: professor._id
      });
      await Classroom.create({
        name: 'Classroom 2',
        owner: professor._id
      });
    });

    test('should get all classrooms for professor', async () => {
      const res = await request(app)
        .get('/api/v1/classrooms')
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.count).toBe(2);
      expect(res.body.data).toHaveLength(2);
    });
  });

  describe('PATCH /api/v1/classrooms/:id', () => {
    let classroom;

    beforeEach(async () => {
      classroom = await Classroom.create({
        name: 'Original Name',
        owner: professor._id
      });
    });

    test('owner should update classroom', async () => {
      const res = await request(app)
        .patch(`/api/v1/classrooms/${classroom._id}`)
        .set('Authorization', `Bearer ${professorToken}`)
        .send({ name: 'Updated Name' });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.name).toBe('Updated Name');
    });

    test('non-owner should not update classroom', async () => {
      const res = await request(app)
        .patch(`/api/v1/classrooms/${classroom._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ name: 'Hacked' });

      expect(res.statusCode).toBe(403);
    });
  });

  describe('Student Management', () => {
    let classroom;

    beforeEach(async () => {
      classroom = await Classroom.create({
        name: 'Test Classroom',
        owner: professor._id
      });
    });

    test('should add student to classroom', async () => {
      const res = await request(app)
        .post(`/api/v1/classrooms/${classroom._id}/students`)
        .set('Authorization', `Bearer ${professorToken}`)
        .send({ email: student.email });

      expect(res.statusCode).toBe(200);
      expect(res.body.data.students).toHaveLength(1);
    });

    test('should remove student from classroom', async () => {
      await classroom.addStudent(student._id);

      const res = await request(app)
        .delete(`/api/v1/classrooms/${classroom._id}/students/${student._id}`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.data.students).toHaveLength(0);
    });
  });
});