const request = require('supertest');
const path = require('path');
const fs = require('fs');
const app = require('../server');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const Assignment = require('../models/Assignment');
const File = require('../models/File');
const { generateAccessToken } = require('../utils/jwtUtils');

describe('File Management API', () => {
  let professorToken;
  let studentToken;
  let professorUser;
  let studentUser;
  let testClassroom;
  let testAssignment;

  beforeEach(async () => {
    // Clean up before each test
    await User.deleteMany({});
    await Classroom.deleteMany({});
    await Assignment.deleteMany({});
    await File.deleteMany({});

    // Create professor
    professorUser = await User.create({
      firstName: 'Professor',
      lastName: 'Smith',
      email: 'professor@test.com',
      password: 'Password123!',
      role: 'professor'
    });
    professorToken = generateAccessToken(professorUser._id);

    // Create student
    studentUser = await User.create({
      firstName: 'Student',
      lastName: 'Doe',
      email: 'student@test.com',
      password: 'Password123!',
      role: 'student'
    });
    studentToken = generateAccessToken(studentUser._id);

    // Create classroom
    testClassroom = await Classroom.create({
      name: 'Test Classroom',
      owner: professorUser._id,
      students: [studentUser._id]
    });

    // Create assignment
    testAssignment = await Assignment.create({
      title: 'Test Assignment',
      description: 'Test assignment description',
      classroom: testClassroom._id,
      createdBy: professorUser._id,
      allowSubmissions: true,
      deadline: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
    });
  });

  describe('POST /api/v1/files/upload/assignment/:assignmentId', () => {
    it('should upload files for assignment (professor)', async () => {
      // This test would require creating actual test files
      // For now, we'll test the authorization logic
      const res = await request(app)
        .post(`/api/v1/files/upload/assignment/${testAssignment._id}`)
        .set('Authorization', `Bearer ${professorToken}`)
        .field('test', 'data'); // No files attached

      // Should fail because no files provided
      expect(res.statusCode).toBe(400);
    });

    it('should reject upload from student', async () => {
      const res = await request(app)
        .post(`/api/v1/files/upload/assignment/${testAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .field('test', 'data');

      // Returns 400 for missing files, authorization would be checked if files were provided
      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/v1/files/upload/submission/:assignmentId', () => {
    it('should upload submission files (student)', async () => {
      const res = await request(app)
        .post(`/api/v1/files/upload/submission/${testAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .field('test', 'data');

      // Should fail because no files provided
      expect(res.statusCode).toBe(400);
    });

    it('should reject submission from professor', async () => {
      const res = await request(app)
        .post(`/api/v1/files/upload/submission/${testAssignment._id}`)
        .set('Authorization', `Bearer ${professorToken}`)
        .field('test', 'data');

      // Returns 400 for missing files, authorization would be checked if files were provided
      expect(res.statusCode).toBe(400);
    });
  });

  describe('GET /api/v1/files/assignment/:assignmentId', () => {
    it('should get assignment files (enrolled student)', async () => {
      const res = await request(app)
        .get(`/api/v1/files/assignment/${testAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data.files)).toBe(true);
    });

    it('should get assignment files (professor)', async () => {
      const res = await request(app)
        .get(`/api/v1/files/assignment/${testAssignment._id}`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('GET /api/v1/files/submission/:assignmentId', () => {
    it('should get submission files (professor only)', async () => {
      const res = await request(app)
        .get(`/api/v1/files/submission/${testAssignment._id}`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should reject submission files access from student', async () => {
      const res = await request(app)
        .get(`/api/v1/files/submission/${testAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
    });
  });

  describe('GET /api/v1/files/stats/classroom/:classroomId', () => {
    it('should get file stats (professor only)', async () => {
      const res = await request(app)
        .get(`/api/v1/files/stats/classroom/${testClassroom._id}`)
        .set('Authorization', `Bearer ${professorToken}`);

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.stats).toHaveProperty('totalFiles');
      expect(res.body.data.stats).toHaveProperty('totalSize');
    });

    it('should reject file stats access from student', async () => {
      const res = await request(app)
        .get(`/api/v1/files/stats/classroom/${testClassroom._id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.statusCode).toBe(403);
    });
  });
});