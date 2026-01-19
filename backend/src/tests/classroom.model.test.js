const mongoose = require('mongoose');
const Classroom = require('../models/Classroom');
const User = require('../models/User');
const connectDB = require('../config/database');
const { closeDatabase, clearDatabase } = require('../utils/dbUtils');

describe('Classroom Model', () => {
  let professor, student;

  beforeAll(async () => {
    await connectDB();

    professor = await User.create({
      email: 'prof@test.com',
      password: 'Test123!',
      firstName: 'Prof',
      lastName: 'Test',
      role: 'professor'
    });

    student = await User.create({
      email: 'student@test.com',
      password: 'Test123!',
      firstName: 'Student',
      lastName: 'Test',
      role: 'student'
    });
  });

  afterEach(async () => {
    await Classroom.deleteMany({});
  });

  afterAll(async () => {
    await clearDatabase();
    await closeDatabase();
  });

  describe('Classroom Creation', () => {
    test('should create classroom with required fields', async () => {
      const classroom = await Classroom.create({
        name: 'Test Classroom',
        owner: professor._id
      });

      expect(classroom.name).toBe('Test Classroom');
      expect(classroom.owner.toString()).toBe(professor._id.toString());
      expect(classroom.inviteCode).toBeDefined();
      expect(classroom.inviteCode).toHaveLength(6);
      expect(classroom.status).toBe('active');
    });

    test('should generate unique invite code', async () => {
      const classroom1 = await Classroom.create({
        name: 'Classroom 1',
        owner: professor._id
      });

      const classroom2 = await Classroom.create({
        name: 'Classroom 2',
        owner: professor._id
      });

      expect(classroom1.inviteCode).not.toBe(classroom2.inviteCode);
    });

    test('should fail without name', async () => {
      await expect(
        Classroom.create({ owner: professor._id })
      ).rejects.toThrow();
    });

    test('should fail without owner', async () => {
      await expect(
        Classroom.create({ name: 'Test' })
      ).rejects.toThrow();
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
      await classroom.addStudent(student._id);
      
      expect(classroom.students).toHaveLength(1);
      expect(classroom.students[0].toString()).toBe(student._id.toString());
      expect(classroom.studentCount).toBe(1);
    });

    test('should not add duplicate student', async () => {
      await classroom.addStudent(student._id);
      
      await expect(
        classroom.addStudent(student._id)
      ).rejects.toThrow('already enrolled');
    });

    test('should remove student from classroom', async () => {
      await classroom.addStudent(student._id);
      await classroom.removeStudent(student._id);
      
      expect(classroom.students).toHaveLength(0);
    });

    test('should check if student is enrolled', async () => {
      await classroom.addStudent(student._id);
      
      expect(classroom.isStudentEnrolled(student._id)).toBe(true);
      expect(classroom.isStudentEnrolled(professor._id)).toBe(false);
    });
  });

  describe('Classroom Methods', () => {
    let classroom;

    beforeEach(async () => {
      classroom = await Classroom.create({
        name: 'Test Classroom',
        owner: professor._id
      });
    });

    test('should regenerate invite code', async () => {
      const originalCode = classroom.inviteCode;
      const newCode = await classroom.regenerateInviteCode();
      
      expect(newCode).not.toBe(originalCode);
      expect(newCode).toHaveLength(6);
    });

    test('should archive classroom', async () => {
      await classroom.archive();
      
      expect(classroom.isArchived).toBe(true);
      expect(classroom.status).toBe('archived');
      expect(classroom.archivedAt).toBeDefined();
    });

    test('should unarchive classroom', async () => {
      await classroom.archive();
      await classroom.unarchive();
      
      expect(classroom.isArchived).toBe(false);
      expect(classroom.status).toBe('active');
      expect(classroom.archivedAt).toBeNull();
    });

    test('should update settings', async () => {
      await classroom.updateSettings({
        allowStudentComments: false,
        allowStudentPosts: true
      });
      
      expect(classroom.settings.allowStudentComments).toBe(false);
      expect(classroom.settings.allowStudentPosts).toBe(true);
    });

    test('should check if user is owner', async () => {
      expect(classroom.isOwner(professor._id)).toBe(true);
      expect(classroom.isOwner(student._id)).toBe(false);
    });
  });

  describe('Static Methods', () => {
    test('should find classroom by invite code', async () => {
      const classroom = await Classroom.create({
        name: 'Test Classroom',
        owner: professor._id
      });

      const found = await Classroom.findByInviteCode(classroom.inviteCode);
      
      expect(found).toBeDefined();
      expect(found._id.toString()).toBe(classroom._id.toString());
    });

    test('should get active classrooms for professor', async () => {
      await Classroom.create({
        name: 'Active 1',
        owner: professor._id
      });

      await Classroom.create({
        name: 'Active 2',
        owner: professor._id
      });

      const archived = await Classroom.create({
        name: 'Archived',
        owner: professor._id
      });
      await archived.archive();

      const active = await Classroom.getActiveForUser(professor._id, 'professor');
      
      expect(active).toHaveLength(2);
    });
  });
});