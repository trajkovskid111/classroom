const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');
const User = require('../models/User');
const { clearDatabase, closeDatabase } = require('../utils/dbUtils');

describe('Assignment Model', () => {
  let professorUser;
  let testClassroom;

  beforeEach(async () => {
    await clearDatabase();

    professorUser = await User.create({
      firstName: 'Professor',
      lastName: 'Smith',
      email: 'professor@test.com',
      password: 'Password123!',
      role: 'professor'
    });

    testClassroom = await Classroom.create({
      name: 'Test Classroom',
      owner: professorUser._id
    });
  });

  describe('Schema Validation', () => {
    it('should create assignment with required fields', async () => {
      const assignment = await Assignment.create({
        title: 'Test Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id
      });

      expect(assignment.title).toBe('Test Assignment');
      expect(assignment.status).toBe('draft');
      expect(assignment.points).toBe(100);
    });

    it('should fail without required fields', async () => {
      await expect(
        Assignment.create({ description: 'Test' })
      ).rejects.toThrow();
    });

    it('should validate title length', async () => {
      await expect(
        Assignment.create({
          title: 'AB',
          classroom: testClassroom._id,
          createdBy: professorUser._id
        })
      ).rejects.toThrow();
    });

    it('should validate status enum', async () => {
      await expect(
        Assignment.create({
          title: 'Test',
          classroom: testClassroom._id,
          createdBy: professorUser._id,
          status: 'invalid'
        })
      ).rejects.toThrow();
    });

    it('should validate points range', async () => {
      await expect(
        Assignment.create({
          title: 'Test',
          classroom: testClassroom._id,
          createdBy: professorUser._id,
          points: -10
        })
      ).rejects.toThrow();

      await expect(
        Assignment.create({
          title: 'Test',
          classroom: testClassroom._id,
          createdBy: professorUser._id,
          points: 2000
        })
      ).rejects.toThrow();
    });
  });

  describe('Instance Methods', () => {
    let assignment;

    beforeEach(async () => {
      assignment = await Assignment.create({
        title: 'Test Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        dueDate: new Date(Date.now() + 86400000) // Tomorrow
      });
    });

    it('should publish assignment', async () => {
      await assignment.publish();
      expect(assignment.status).toBe('published');
      expect(assignment.publishedAt).toBeDefined();
    });

    it('should unpublish assignment', async () => {
      await assignment.publish();
      await assignment.unpublish();
      expect(assignment.status).toBe('draft');
      expect(assignment.publishedAt).toBeNull();
    });

    it('should close assignment', async () => {
      await assignment.publish();
      await assignment.close();
      expect(assignment.status).toBe('closed');
      expect(assignment.closedAt).toBeDefined();
    });

    it('should reopen assignment', async () => {
      await assignment.publish();
      await assignment.close();
      await assignment.reopen();
      expect(assignment.status).toBe('published');
      expect(assignment.closedAt).toBeNull();
    });

    it('should add attachment', async () => {
      await assignment.addAttachment({
        filename: 'test.pdf',
        originalName: 'test.pdf',
        mimetype: 'application/pdf',
        size: 1024,
        path: '/uploads/test.pdf'
      });
      expect(assignment.attachments).toHaveLength(1);
    });

    it('should remove attachment', async () => {
      await assignment.addAttachment({
        filename: 'test.pdf',
        originalName: 'test.pdf',
        mimetype: 'application/pdf',
        size: 1024,
        path: '/uploads/test.pdf'
      });
      const attachmentId = assignment.attachments[0]._id;
      await assignment.removeAttachment(attachmentId);
      expect(assignment.attachments).toHaveLength(0);
    });
  });

  describe('Virtuals', () => {
    it('should detect overdue assignment', async () => {
      const assignment = await Assignment.create({
        title: 'Overdue Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        dueDate: new Date(Date.now() - 86400000) // Yesterday
      });
      // Publish it after creation
      await assignment.publish();
      expect(assignment.isOverdue).toBe(true);
    });

    it('should detect upcoming assignment', async () => {
      const assignment = await Assignment.create({
        title: 'Upcoming Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        status: 'published',
        dueDate: new Date(Date.now() + 3600000) // 1 hour from now
      });

      expect(assignment.isUpcoming).toBe(true);
    });

    it('should calculate time remaining', async () => {
      const futureDate = new Date(Date.now() + 86400000 * 2); // 2 days
      const assignment = await Assignment.create({
        title: 'Future Assignment',
        classroom: testClassroom._id,
        createdBy: professorUser._id,
        dueDate: futureDate
      });

      const timeRemaining = assignment.timeRemaining;
      expect(timeRemaining).toBeDefined();
      expect(timeRemaining.days).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Static Methods', () => {
    beforeEach(async () => {
      await Assignment.create([
        {
          title: 'Assignment 1',
          classroom: testClassroom._id,
          createdBy: professorUser._id,
          status: 'published',
          topic: 'JavaScript'
        },
        {
          title: 'Assignment 2',
          classroom: testClassroom._id,
          createdBy: professorUser._id,
          status: 'draft',
          topic: 'React'
        },
        {
          title: 'Assignment 3',
          classroom: testClassroom._id,
          createdBy: professorUser._id,
          status: 'published',
          topic: 'JavaScript'
        }
      ]);
    });

    it('should get assignments by classroom', async () => {
      const assignments = await Assignment.getByClassroom(testClassroom._id);
      expect(assignments).toHaveLength(3);
    });

    it('should filter by status', async () => {
      const assignments = await Assignment.getByClassroom(testClassroom._id, {
        status: 'published'
      });
      expect(assignments).toHaveLength(2);
    });

    it('should get published assignments only', async () => {
      const assignments = await Assignment.getPublishedForClassroom(testClassroom._id);
      expect(assignments).toHaveLength(2);
      assignments.forEach(a => expect(a.status).toBe('published'));
    });

    it('should get assignments by topic', async () => {
      const assignments = await Assignment.getByTopic(testClassroom._id, 'JavaScript');
      expect(assignments).toHaveLength(2);
    });

    it('should get all topics', async () => {
      const topics = await Assignment.getTopics(testClassroom._id);
      expect(topics).toContain('JavaScript');
      expect(topics).toContain('React');
    });
  });
});