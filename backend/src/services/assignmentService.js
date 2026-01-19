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

    return assignment;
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
}

module.exports = new AssignmentService();