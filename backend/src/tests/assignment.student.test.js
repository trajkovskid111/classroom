const request = require('supertest');
const app = require('../server');
const User = require('../models/User');
const Classroom = require('../models/Classroom');
const Assignment = require('../models/Assignment');
const { clearDatabase } = require('../utils/dbUtils');

describe('Assignment Student API', () => {
  let studentToken;
  let studentUser;
  let professorUser;
  let testClassroom;
  let publishedAssignment;

  beforeEach(async () => {
    await clearDatabase();

    professorUser = await User.create({
      firstName: 'Professor',
      lastName: 'Smith',
      email: 'professor@test.com',
      password: 'Password123!',
      role: 'professor'
    });

    studentUser = await User.create({
      firstName: 'Student',
      lastName: 'Johnson',
      email: 'student@test.com',
      password: 'Password123!',
      role: 'student'
    });

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'student@test.com',
        password: 'Password123!'
      });
    studentToken = loginRes.body.data.accessToken;

    testClassroom = await Classroom.create({
      name: 'Test Classroom',
      owner: professorUser._id,
      students: [studentUser._id]
    });

    publishedAssignment = await Assignment.create({
      title: 'Published Assignment',
      classroom: testClassroom._id,
      createdBy: professorUser._id,
      status: 'published',
      dueDate: new Date(Date.now() + 86400000),
      topic: 'JavaScript'
    });
  });

  describe('GET /api/v1/students/assignments', () => {
    it('should return published assignments for enrolled classrooms', async () => {
      const res = await request(app)
        .get('/api/v1/students/assignments')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Published Assignment');
    });

    it('should not return draft assignments', async () => {
      await Assignment.create({
        title: 'Draft Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'draft'
      });

      const res = await request(app)
        .get('/api/v1/students/assignments')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
    });

    it('should filter by topic', async () => {
      await Assignment.create({
        title: 'React Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'published',
        topic: 'React'
      });

      const res = await request(app)
        .get('/api/v1/students/assignments')
        .set('Authorization', `Bearer ${studentToken}`)
        .query({ topic: 'JavaScript' })
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].topic).toBe('JavaScript');
    });

    it('should filter by classroom', async () => {
      const otherClassroom = await Classroom.create({
        name: 'Other Classroom',
        owner: professorUser._id,
        students: [studentUser._id]
      });

      await Assignment.create({
        title: 'Other Assignment',
        classroom: otherClassroom._id,
        createdBy: professorUser._id,
        status: 'published'
      });

      const res = await request(app)
        .get('/api/v1/students/assignments')
        .set('Authorization', `Bearer ${studentToken}`)
        .query({ classroomId: testClassroom._id.toString() })
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Published Assignment');
    });
  });

  describe('GET /api/v1/students/assignments/:id', () => {
    it('should return assignment details with submission status', async () => {
      const res = await request(app)
        .get(`/api/v1/students/assignments/${publishedAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Published Assignment');
      expect(res.body.data.submissionStatus).toBeNull();
    });

    it('should fail if student not enrolled', async () => {
      const otherClassroom = await Classroom.create({
        name: 'Other Classroom',
        owner: professorUser._id
      });

      const otherAssignment = await Assignment.create({
        title: 'Other Assignment',
        classroom: otherClassroom._id,
        createdBy: professorUser._id,
        status: 'published'
      });

      const res = await request(app)
        .get(`/api/v1/students/assignments/${otherAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);

      expect(res.body.success).toBe(false);
    });

    it('should fail for draft assignments', async () => {
      const draftAssignment = await Assignment.create({
        title: 'Draft Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'draft'
      });

      const res = await request(app)
        .get(`/api/v1/students/assignments/${draftAssignment._id}`)
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(403);

      expect(res.body.message).toContain('not published');
    });
  });

  describe('GET /api/v1/students/assignments/upcoming', () => {
    it('should return upcoming assignments', async () => {
      await Assignment.create({
        title: 'Upcoming Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'published',
        dueDate: new Date(Date.now() + 3600000) // 1 hour from now
      });

      const res = await request(app)
        .get('/api/v1/students/assignments/upcoming')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should respect days parameter', async () => {
      await Assignment.create({
        title: 'Far Future Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'published',
        dueDate: new Date(Date.now() + 86400000 * 10) // 10 days from now
      });

      const res = await request(app)
        .get('/api/v1/students/assignments/upcoming')
        .set('Authorization', `Bearer ${studentToken}`)
        .query({ days: 3 })
        .expect(200);

      const farFuture = res.body.data.find(a => a.title === 'Far Future Assignment');
      expect(farFuture).toBeUndefined();
    });
  });

  describe('GET /api/v1/students/assignments/overdue', () => {
    it('should return overdue assignments without submission', async () => {
      const overdueAssignment = await Assignment.create({
        title: 'Overdue Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'published',
        dueDate: new Date(Date.now() + 86400000), // Future date first
        topic: 'Math'
      });

      // Update due date to past to make it overdue
      await Assignment.findByIdAndUpdate(overdueAssignment._id, {
        dueDate: new Date(Date.now() - 86400000) // Yesterday
      });

      const res = await request(app)
        .get('/api/v1/students/assignments/overdue')
        .set('Authorization', `Bearer ${studentToken}`)
        .expect(200);

      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toBe('Overdue Assignment');
    });
  });
});