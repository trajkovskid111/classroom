const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../utils/customErrors');

class AssignmentService {
  /**
   * Create new assignment
   */
  async createAssignment(professorId, assignmentData) {
    const { classroom: classroomId } = assignmentData;

    // Verify classroom ownership
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    const assignment = await Assignment.create({
      ...assignmentData,
      createdBy: professorId
    });

    return await assignment.populate('createdBy', 'firstName lastName email');
  }

  /**
   * Get all assignments for a classroom (professor)
   */
  async getClassroomAssignments(classroomId, professorId, filters = {}) {
    // Verify ownership
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    const assignments = await Assignment.getByClassroom(classroomId, filters);
    return assignments;
  }

  /**
   * Get assignment by ID (professor)
   */
  async getAssignment(assignmentId, professorId) {
    const Submission = require('../models/Submission');
    
    const assignment = await Assignment.findById(assignmentId)
      .populate('classroom', 'name section')
      .populate('createdBy', 'firstName lastName email');

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership through classroom
    const classroom = await Classroom.findById(assignment.classroom._id);
    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    // Calculate submission statistics
    const submissionCount = await Submission.countDocuments({
      assignment: assignmentId,
      status: { $in: ['submitted', 'graded', 'returned'] }
    });

    const gradedCount = await Submission.countDocuments({
      assignment: assignmentId,
      status: { $in: ['graded', 'returned'] }
    });

    const pendingCount = await Submission.countDocuments({
      assignment: assignmentId,
      status: 'submitted'
    });

    // Attach statistics to assignment object
    const assignmentObj = assignment.toObject();
    assignmentObj.submissionCount = submissionCount;
    assignmentObj.gradedCount = gradedCount;
    assignmentObj.pendingCount = pendingCount;

    return assignmentObj;
  }

  /**
   * Update assignment
   */
  async updateAssignment(assignmentId, professorId, updateData) {
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    // Cannot change classroom
    delete updateData.classroom;
    delete updateData.createdBy;

    Object.assign(assignment, updateData);
    await assignment.save();

    return await assignment.populate('createdBy', 'firstName lastName email');
  }

  /**
   * Delete assignment
   */
  async deleteAssignment(assignmentId, professorId) {
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    // TODO: Delete associated submissions and files
    await assignment.deleteOne();

    return { message: 'Assignment deleted successfully' };
  }

  /**
   * Publish assignment
   */
  async publishAssignment(assignmentId, professorId) {
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    await assignment.publish();
    return assignment;
  }

  /**
   * Unpublish assignment
   */
  async unpublishAssignment(assignmentId, professorId) {
    const assignment = await Assignment.findById(assignmentId);

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership
    const classroom = await Classroom.findById(assignment.classroom);
    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    await assignment.unpublish();
    return assignment;
  }

  /**
   * Get all topics for a classroom
   */
  async getTopics(classroomId, professorId) {
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    if (!classroom.isOwner(professorId)) {
      throw new ForbiddenError('You do not own this classroom');
    }

    const topics = await Assignment.getTopics(classroomId);
    return topics;
  }

  /**
   * Get published assignments for student (enrolled classrooms)
   */
  async getAssignmentsForStudent(studentId, filters = {}) {
    const Classroom = require('../models/Classroom');
    
    // Get all classrooms where student is enrolled
    const classrooms = await Classroom.find({
      students: studentId,
      isArchived: false
    }).select('_id');
    
    const classroomIds = classrooms.map(c => c._id);
    
    const query = {
      status: 'published'
    };
    
    if (filters.classroomId) {
      // Check if student is enrolled in the specified classroom
      if (!classroomIds.some(id => id.toString() === filters.classroomId.toString())) {
        throw new ForbiddenError('You are not enrolled in this classroom');
      }
      query.classroom = filters.classroomId;
    } else {
      query.classroom = { $in: classroomIds };
    }
    
    if (filters.topic) {
      query.topic = filters.topic;
    }
    
    let sortBy = filters.sortBy || 'dueDate';
    
    const assignments = await Assignment.find(query)
      .populate('classroom', 'name section subject')
      .populate('createdBy', 'firstName lastName')
      .sort(sortBy);
    
    return assignments;
  }

  /**
   * Get assignment details for student
   */
  async getAssignmentForStudent(assignmentId, studentId) {
    const Classroom = require('../models/Classroom');
    const Submission = require('../models/Submission');
    
    const assignment = await Assignment.findById(assignmentId)
      .populate('classroom', 'name section subject')
      .populate('createdBy', 'firstName lastName');
    
    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }
    
    if (assignment.status !== 'published') {
      throw new ForbiddenError('This assignment is not published');
    }
    
    // Check if student is enrolled in the classroom
    const classroom = await Classroom.findById(assignment.classroom._id);
    if (!classroom.isStudentEnrolled(studentId)) {
      throw new ForbiddenError('You are not enrolled in this classroom');
    }
    
    // Get student's submission status
    const submission = await Submission.findOne({
      assignment: assignmentId,
      student: studentId
    });
    
    return {
      assignment,
      submissionStatus: submission ? {
        submitted: submission.status !== 'draft',
        submittedAt: submission.submittedAt,
        status: submission.status,
        // Only show grade and feedback if submission has been returned to student
        grade: submission.status === 'returned' ? submission.grade : null,
        feedback: submission.status === 'returned' ? submission.feedback : null
      } : null
    };
  }

  /**
   * Get upcoming assignments for student
   */
  async getUpcomingAssignments(studentId, daysAhead = 7) {
    const Classroom = require('../models/Classroom');
    
    const classrooms = await Classroom.find({
      students: studentId,
      isArchived: false
    }).select('_id');
    
    const classroomIds = classrooms.map(c => c._id);
    
    const now = new Date();
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + daysAhead);
    
    const assignments = await Assignment.find({
      classroom: { $in: classroomIds },
      status: 'published',
      dueDate: {
        $gte: now,
        $lte: futureDate
      }
    })
      .populate('classroom', 'name section')
      .populate('createdBy', 'firstName lastName')
      .sort('dueDate');
    
    return assignments;
  }

  /**
   * Get overdue assignments for student
   */
  async getOverdueAssignments(studentId) {
    const Classroom = require('../models/Classroom');
    // const Submission = require('../models/Submission'); // TODO: Add when Submission model exists
    
    const classrooms = await Classroom.find({
      students: studentId,
      isArchived: false
    }).select('_id');
    
    const classroomIds = classrooms.map(c => c._id);
    
    const assignments = await Assignment.find({
      classroom: { $in: classroomIds },
      status: 'published',
      dueDate: { $lt: new Date() }
    })
      .populate('classroom', 'name section')
      .sort('dueDate');
    
    // Filter out assignments that have been submitted
    // TODO: Uncomment when Submission model exists
    // const assignmentsWithStatus = await Promise.all(
    //   assignments.map(async (assignment) => {
    //     const submission = await Submission.findOne({
    //       assignment: assignment._id,
    //       student: studentId
    //     });
    //     
    //     return {
    //       assignment,
    //       hasSubmission: !!submission
    //     };
    //   })
    // );
    // 
    // // Return only assignments without submission
    // return assignmentsWithStatus
    //   .filter(item => !item.hasSubmission)
    //   .map(item => item.assignment);
    
    // For now, return all overdue assignments
    return assignments;
  }

  /**
   * Get assignments by topic for student
   */
  async getAssignmentsByTopic(classroomId, studentId, topic) {
    const Classroom = require('../models/Classroom');
    
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }
    
    if (!classroom.isStudentEnrolled(studentId)) {
      throw new ForbiddenError('You are not enrolled in this classroom');
    }
    
    const assignments = await Assignment.getByTopic(classroomId, topic);
    return assignments;
  }

  /**
   * Get all topics for student's classroom
   */
  async getTopicsForStudent(classroomId, studentId) {
    const Classroom = require('../models/Classroom');
    
    const classroom = await Classroom.findById(classroomId);
    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }
    
    if (!classroom.isStudentEnrolled(studentId)) {
      throw new ForbiddenError('You are not enrolled in this classroom');
    }
    
    const topics = await Assignment.getTopics(classroomId);
    return topics;
  }
}

module.exports = new AssignmentService();