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
    let query = Classroom.findById(classroomId)
      .populate('owner', 'firstName lastName email avatar');

    // For students, don't expose invite code
    if (role === 'student') {
      query = query.select('-inviteCode');
    }

    const classroom = await query.populate('students', 'firstName lastName email avatar');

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
    const Assignment = require('../models/Assignment');
    const Submission = require('../models/Submission');

    const classroom = await Classroom.findById(classroomId)
      .populate('students', 'firstName lastName');

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(userId)) {
      throw new ForbiddenError('Only the classroom owner can view statistics');
    }

    // Get assignment statistics
    const totalAssignments = await Assignment.countDocuments({ classroom: classroomId });
    const publishedAssignments = await Assignment.countDocuments({ 
      classroom: classroomId, 
      status: 'published' 
    });
    const draftAssignments = await Assignment.countDocuments({ 
      classroom: classroomId, 
      status: 'draft' 
    });

    // Get submission statistics
    const totalSubmissions = await Submission.countDocuments({ classroom: classroomId });
    const submittedCount = await Submission.countDocuments({ 
      classroom: classroomId, 
      status: { $in: ['submitted', 'graded'] } 
    });
    const gradedCount = await Submission.countDocuments({ 
      classroom: classroomId, 
      status: 'graded' 
    });
    const pendingCount = await Submission.countDocuments({ 
      classroom: classroomId, 
      status: 'submitted' 
    });

    // Calculate average grade
    const gradedSubmissions = await Submission.find({ 
      classroom: classroomId, 
      status: 'graded',
      'grade.percentage': { $ne: null }
    }).select('grade.percentage');

    const averageGrade = gradedSubmissions.length > 0
      ? gradedSubmissions.reduce((sum, sub) => sum + sub.grade.percentage, 0) / gradedSubmissions.length
      : null;

    // Get submission rate (percentage of assignments that have been submitted)
    const submissionRate = publishedAssignments > 0 && classroom.studentCount > 0
      ? (submittedCount / (publishedAssignments * classroom.studentCount)) * 100
      : 0;

    // Get grade distribution
    const gradeDistribution = await Submission.aggregate([
      { 
        $match: { 
          classroom: classroomId, 
          status: 'graded',
          'grade.letterGrade': { $ne: null }
        } 
      },
      { 
        $group: { 
          _id: '$grade.letterGrade', 
          count: { $sum: 1 } 
        } 
      },
      { $sort: { _id: 1 } }
    ]);

    return {
      studentCount: classroom.studentCount,
      status: classroom.status,
      createdAt: classroom.createdAt,
      students: classroom.students.map(s => ({
        id: s._id,
        name: s.fullName,
        email: s.email
      })),
      assignments: {
        total: totalAssignments,
        published: publishedAssignments,
        draft: draftAssignments
      },
      submissions: {
        total: totalSubmissions,
        submitted: submittedCount,
        graded: gradedCount,
        pending: pendingCount,
        averageGrade: averageGrade ? Math.round(averageGrade * 10) / 10 : null,
        submissionRate: Math.round(submissionRate * 10) / 10
      },
      gradeDistribution: gradeDistribution.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    };
  }

  /**
   * Join classroom by invite code
   */
  async joinClassroom(inviteCode, studentId) {
    const classroom = await Classroom.findOne({ inviteCode })
      .populate('owner', 'firstName lastName email');

    if (!classroom) {
      throw new NotFoundError('Invalid invite code');
    }

    if (classroom.isArchived) {
      throw new BadRequestError('Cannot join an archived classroom');
    }

    // Check if student is already enrolled
    if (classroom.isStudentEnrolled(studentId)) {
      throw new BadRequestError('You are already enrolled in this classroom');
    }

    // Add student to classroom
    classroom.students.push(studentId);
    await classroom.save();

    return classroom;
  }

  /**
   * Leave classroom
   */
  async leaveClassroom(classroomId, studentId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    // Check if student is enrolled
    if (!classroom.isStudentEnrolled(studentId)) {
      throw new BadRequestError('You are not enrolled in this classroom');
    }

    // Remove student from classroom
    classroom.students = classroom.students.filter(
      id => id.toString() !== studentId.toString()
    );
    await classroom.save();

    return { message: 'Successfully left classroom' };
  }

  /**
   * Get classroom details for student
   */
  async getClassroomForStudent(classroomId, studentId) {
    const classroom = await Classroom.findById(classroomId)
      .populate('owner', 'firstName lastName email avatar')
      .select('-inviteCode'); // Don't expose invite code to students

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    // Check if student is enrolled
    if (!classroom.isStudentEnrolled(studentId)) {
      throw new ForbiddenError('You are not enrolled in this classroom');
    }

    return classroom;
  }
}

module.exports = new ClassroomService();