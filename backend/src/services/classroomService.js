const Classroom = require('../models/Classroom');
const User = require('../models/User');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../utils/customErrors');

class ClassroomService {
  /**
   * Create new classroom
   */
  async createClassroom(ownerId, classroomData) {
    const classroom = await Classroom.create({
      ...classroomData,
      owner: ownerId
    });

    return await classroom.populate('owner', 'firstName lastName email');
  }

  /**
   * Get all classrooms for a user
   */
  async getClassroomsForUser(userId, role, filters = {}) {
    const { status = 'active', search } = filters;

    let classrooms;

    if (status === 'archived') {
      classrooms = await Classroom.getArchivedForUser(userId, role);
    } else {
      classrooms = await Classroom.getActiveForUser(userId, role);
    }

    // Apply search filter if provided
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      classrooms = classrooms.filter(c =>
        searchRegex.test(c.name) ||
        searchRegex.test(c.section) ||
        searchRegex.test(c.subject)
      );
    }

    return classrooms;
  }

  /**
   * Get classroom by ID
   */
  async getClassroomById(classroomId, userId, role) {
    const classroom = await Classroom.findById(classroomId)
      .populate('owner', 'firstName lastName email avatar')
      .populate('students', 'firstName lastName email avatar');

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    // Check if user has access
    const hasAccess = role === 'professor'
      ? classroom.isOwner(userId)
      : classroom.isStudentEnrolled(userId);

    if (!hasAccess) {
      throw new ForbiddenError('You do not have access to this classroom');
    }

    return classroom;
  }

  /**
   * Update classroom
   */
  async updateClassroom(classroomId, userId, updateData) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can update it');
    }

    // Update allowed fields
    const allowedUpdates = ['name', 'section', 'subject', 'room', 'description', 'coverColor', 'coverImage'];
    allowedUpdates.forEach(field => {
      if (updateData[field] !== undefined) {
        classroom[field] = updateData[field];
      }
    });

    await classroom.save();
    return await classroom.populate('owner', 'firstName lastName email');
  }

  /**
   * Delete classroom
   */
  async deleteClassroom(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can delete it');
    }

    await classroom.deleteOne();
    return { message: 'Classroom deleted successfully' };
  }

  /**
   * Archive classroom
   */
  async archiveClassroom(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can archive it');
    }

    await classroom.archive();
    return classroom;
  }

  /**
   * Unarchive classroom
   */
  async unarchiveClassroom(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can unarchive it');
    }

    await classroom.unarchive();
    return classroom;
  }

  /**
   * Regenerate invite code
   */
  async regenerateInviteCode(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can regenerate invite code');
    }

    const newCode = await classroom.regenerateInviteCode();
    return { inviteCode: newCode };
  }

  /**
   * Add student to classroom
   */
  async addStudent(classroomId, studentEmail, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can add students');
    }

    // Find student by email
    const student = await User.findOne({ email: studentEmail, role: 'student' });

    if (!student) {
      throw new NotFoundError('Student not found with this email');
    }

    // Check if already enrolled
    if (classroom.isStudentEnrolled(student._id)) {
      throw new BadRequestError('Student is already enrolled in this classroom');
    }

    await classroom.addStudent(student._id);
    return await classroom.populate('students', 'firstName lastName email avatar');
  }

  /**
   * Remove student from classroom
   */
  async removeStudent(classroomId, studentId, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can remove students');
    }

    await classroom.removeStudent(studentId);
    return await classroom.populate('students', 'firstName lastName email avatar');
  }

  /**
   * Get classroom students
   */
  async getClassroomStudents(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId)
      .populate('students', 'firstName lastName email avatar createdAt');

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can view students');
    }

    return classroom.students;
  }

  /**
   * Update classroom settings
   */
  async updateSettings(classroomId, userId, settings) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can update settings');
    }

    await classroom.updateSettings(settings);
    return classroom.settings;
  }

  /**
   * Get classroom statistics
   */
  async getClassroomStats(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId)
      .populate('students', 'firstName lastName');

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can view statistics');
    }

    // TODO: Add more statistics when assignments/submissions are implemented
    return {
      studentCount: classroom.studentCount,
      status: classroom.status,
      createdAt: classroom.createdAt,
      students: classroom.students.map(s => ({
        id: s._id,
        name: s.fullName,
        email: s.email
      }))
    };
  }
}

module.exports = new ClassroomService();