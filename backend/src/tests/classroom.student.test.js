const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const { generateAccessToken } = require('../utils/jwtUtils');
const connectDB = require('../config/database');
const { clearDatabase, closeDatabase } = require('../utils/dbUtils');

describe('Classroom Student API', () => {
  let studentToken;
  let studentUser;
  let professorUser;
  let testClassroom;

  beforeEach(async () => {
    await clearDatabase();

    // Create professor
    professorUser = await User.create({
      firstName: 'Professor',
      lastName: 'Smith',
      email: 'professor@test.com',
      password: 'Password123!',
      role: 'professor'
    });

    // Create student
    studentUser = await User.create({
      firstName: 'Student',
      lastName: 'Johnson',
      email: 'student@test.com',
      password: 'Password123!',
      role: 'student'
    });

    // Generate student token directly
    studentToken = generateAccessToken(studentUser._id);

    // Create test classroom
    testClassroom = await Classroom.create({
      name: 'Test Classroom',
      subject: 'Computer Science',
      section: 'A',
      owner: professorUser._id
    });
  });

  describe('POST /api/v1/classrooms/join', () => {
    it('should allow student to join classroom with valid invite code', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms/join')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ inviteCode: testClassroom.inviteCode })
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toBe('Successfully joined classroom');
      expect(res.body.data.name).toBe('Test Classroom');
      expect(res.body.data.students).toContain(studentUser._id.toString());
    });

    it('should fail with invalid invite code', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms/join')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ inviteCode: 'INVALID' })
        .expect(422);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Validation failed');
    });

    it('should fail if student already enrolled', async () => {
      // Join first time
      await request(app)
        .post('/api/v1/classrooms/join')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ inviteCode: testClassroom.inviteCode });

      // Try to join again
      const res = await request(app)
        .post('/api/v1/classrooms/join')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ inviteCode: testClassroom.inviteCode })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('already enrolled');
    });

    it('should fail if classroom is archived', async () => {
      testClassroom.isArchived = true;
      await testClassroom.save();

      const res = await request(app)
        .post('/api/v1/classrooms/join')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ inviteCode: testClassroom.inviteCode })
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('archived');
    });

    it('should require authentication', async () => {
      await request(app)
        .post('/api/v1/classrooms/join')
        .send({ inviteCode: testClassroom.inviteCode })
        .expect(401);
    });

    it('should validate invite code format', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms/join')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ inviteCode: '123' })
        .expect(422);

      expect(res.body.errors).toBeDefined();
    });
  });

  describe('GET /api/v1/classrooms/enrolled', () => {
    beforeEach(async () => {
      // Enroll student in classroom
      testClassroom.students.push(studentUser._id);
      await testClassroom.save();
    });

    it('should return enrolled classrooms for student', async () => {
      const res = await request(app)
        .get('/api/v1/classrooms/enrolled')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Test Classroom');
    });

    it('should filter by search query', async () => {
      // Create another classroom
      await Classroom.create({
        name: 'Math Classroom',
        subject: 'Mathematics',
        owner: professorUser._id,
        students: [studentUser._id]
      });

      const res = await request(app)
        .get('/api/v1/classrooms/enrolled')
        .set('Authorization', `Bearer ${studentToken}`)
        .query({ search: 'Computer' })
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].subject).toBe('Computer Science');
    });

    it('should filter by status', async () => {
      testClassroom.isArchived = true;
      await testClassroom.save();

      const res = await request(app)
        .get('/api/v1/classrooms/enrolled')
        .set('Authorization', `Bearer ${studentToken}`)
        .query({ status: 'archived' })
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].isArchived).toBe(true);
    });

    it('should return empty array if no enrollments', async () => {
      testClassroom.students = [];
      await testClassroom.save();

      const res = await request(app)
        .get('/api/v1/classrooms/enrolled')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(0);
    });

    it('should require authentication', async () => {
      await request(app)
        .get('/api/v1/classrooms/enrolled')
        .expect(401);
    });
  });

  describe('POST /api/v1/classrooms/:id/leave', () => {
    beforeEach(async () => {
      // Enroll student in classroom
      testClassroom.students.push(studentUser._id);
      await testClassroom.save();
    });

    it('should allow student to leave classroom', async () => {
      const res = await request(app)
        .post(`/api/v1/classrooms/${testClassroom._id}/leave`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.message).toContain('Successfully left');

      // Verify student removed from classroom
      const updatedClassroom = await Classroom.findById(testClassroom._id);
      expect(updatedClassroom.students).not.toContainEqual(studentUser._id);
    });

    it('should fail if student not enrolled', async () => {
      testClassroom.students = [];
      await testClassroom.save();

      const res = await request(app)
        .post(`/api/v1/classrooms/${testClassroom._id}/leave`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(400);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('not enrolled');
    });

    it('should fail with invalid classroom ID', async () => {
      const res = await request(app)
        .post('/api/v1/classrooms/123456789012345678901234/leave')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });

    it('should require authentication', async () => {
      await request(app)
        .post(`/api/v1/classrooms/${testClassroom._id}/leave`)
        .expect(401);
    });
  });

  describe('GET /api/v1/classrooms/:id (Student View)', () => {
    it('should return classroom details for enrolled student', async () => {
      // Enroll student directly
      testClassroom.students.push(studentUser._id);
      await testClassroom.save();

      const res = await request(app)
        .get(`/api/v1/classrooms/${testClassroom._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toBe('Test Classroom');
      expect(res.body.data.inviteCode).toBeUndefined(); // Should not expose to students
    });

    it('should fail if student not enrolled', async () => {
      const res = await request(app)
        .get(`/api/v1/classrooms/${testClassroom._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);

      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('access');
    });
  });
});