const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');
const File = require('../models/File');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../utils/customErrors');

class SubmissionService {
  /**
   * Create or get draft submission for student
   */
  async createOrGetDraft(assignmentId, studentId) {
    const assignment = await Assignment.findById(assignmentId)
      .populate('classroom');

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Check if student is enrolled
    const classroom = assignment.classroom;
    if (!classroom.students.some(s => s.toString() === studentId.toString())) {
      throw new ForbiddenError('You are not enrolled in this classroom');
    }

    // Check if assignment is published
    if (assignment.status !== 'published') {
      throw new BadRequestError('This assignment is not yet available');
    }

    // Find existing submission or create new one
    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: studentId
    });

    if (!submission) {
      try {
        submission = await Submission.create({
          assignment: assignmentId,
          student: studentId,
          classroom: classroom._id
        });
      } catch (error) {
        // Handle duplicate key error - fetch the existing submission
        if (error.code === 11000) {
          submission = await Submission.findOne({
            assignment: assignmentId,
            student: studentId
          });
          if (!submission) {
            throw new BadRequestError('Error creating submission');
          }
        } else {
          throw error;
        }
      }
    }

    return await submission.populate([
      { path: 'assignment', select: 'title dueDate points instructions' },
      { path: 'classroom', select: 'name section' }
    ]);
  }

  /**
   * Update draft submission
   */
  async updateSubmission(submissionId, studentId, updateData) {
    const submission = await Submission.findById(submissionId);

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify ownership
    if (submission.student.toString() !== studentId.toString()) {
      throw new ForbiddenError('You can only update your own submissions');
    }

    // Check if editable
    if (!submission.isEditable()) {
      throw new BadRequestError('This submission cannot be edited');
    }

    // Update allowed fields
    if (updateData.content !== undefined) {
      submission.content = updateData.content;
    }

    await submission.save();
    return submission;
  }

  /**
   * Submit submission
   */
  async submitSubmission(submissionId, studentId) {
    const submission = await Submission.findById(submissionId)
      .populate('assignment');

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify ownership
    if (submission.student.toString() !== studentId.toString()) {
      throw new ForbiddenError('You can only submit your own submissions');
    }

    // Check if already submitted
    if (submission.status !== 'draft') {
      throw new BadRequestError('Submission already submitted');
    }

    // Submit
    await submission.submit();

    return await submission.populate([
      { path: 'assignment', select: 'title dueDate points' },
      { path: 'classroom', select: 'name section' }
    ]);
  }

  /**
   * Delete submission (only if draft)
   */
  async deleteSubmission(submissionId, studentId) {
    const submission = await Submission.findById(submissionId);

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify ownership
    if (submission.student.toString() !== studentId.toString()) {
      throw new ForbiddenError('You can only delete your own submissions');
    }

    // Can only delete drafts
    if (submission.status !== 'draft') {
      throw new BadRequestError('Can only delete draft submissions');
    }

    // Delete associated files
    if (submission.files && submission.files.length > 0) {
      await File.deleteMany({ _id: { $in: submission.files.map(f => f.fileId) } });
    }

    await submission.deleteOne();
    return { message: 'Submission deleted successfully' };
  }

  /**
   * Get submission by ID
   */
  async getSubmissionById(submissionId, studentId) {
    const submission = await Submission.findById(submissionId)
      .populate('assignment', 'title dueDate points instructions')
      .populate('classroom', 'name section')
      .populate('gradedBy', 'firstName lastName');

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify ownership
    if (submission.student.toString() !== studentId.toString()) {
      throw new ForbiddenError('You can only view your own submissions');
    }

    // Mark as viewed if returned
    if (submission.status === 'returned' && !submission.viewedByStudent) {
      await submission.markAsViewed();
    }

    return submission;
  }

  /**
   * Get all submissions for a student
   */
  async getStudentSubmissions(studentId, filters = {}) {
    const { classroomId, status, search } = filters;

    let query = { student: studentId };

    if (classroomId) {
      query.classroom = classroomId;
    }

    if (status) {
      query.status = status;
    }

    let submissions = await Submission.find(query)
      .populate('assignment', 'title dueDate points')
      .populate('classroom', 'name section')
      .sort({ createdAt: -1 });

    // Apply search filter
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      submissions = submissions.filter(s =>
        searchRegex.test(s.assignment.title) ||
        searchRegex.test(s.classroom.name)
      );
    }

    return submissions;
  }

  /**
   * Check if student can resubmit
   */
  async checkResubmissionEligibility(submissionId, studentId) {
    const submission = await Submission.findById(submissionId)
      .populate('assignment');

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify ownership
    if (submission.student.toString() !== studentId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    const canResubmit = await submission.canResubmit();

    return {
      canResubmit,
      attemptNumber: submission.attemptNumber,
      maxAttempts: submission.assignment.maxAttempts,
      resubmissionDeadline: submission.assignment.resubmissionDeadline
    };
  }

  /**
   * Request resubmission
   */
  async requestResubmission(submissionId, studentId) {
    const submission = await Submission.findById(submissionId);

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify ownership
    if (submission.student.toString() !== studentId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    // Check eligibility
    const canResubmit = await submission.canResubmit();
    if (!canResubmit) {
      throw new BadRequestError('Resubmission not allowed for this assignment');
    }

    // Reset to draft status
    submission.status = 'draft';
    submission.submittedAt = null;
    await submission.save();

    return submission;
  }

  /**
   * Get all submissions for an assignment (Professor)
   */
  async getAssignmentSubmissions(assignmentId, professorId, filters = {}) {
    const assignment = await Assignment.findById(assignmentId)
      .populate('classroom');

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify professor owns the classroom
    if (assignment.classroom.owner.toString() !== professorId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    const { status, isLate, search, sortBy = 'submittedAt', order = 'desc' } = filters;

    let query = { assignment: assignmentId };

    if (status) {
      query.status = status;
    }

    if (isLate !== undefined) {
      query.isLate = isLate === 'true';
    }

    let submissions = await Submission.find(query)
      .populate('student', 'firstName lastName email avatar')
      .populate('gradedBy', 'firstName lastName')
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 });

    // Apply search filter
    if (search) {
      const searchRegex = new RegExp(search, 'i');
      submissions = submissions.filter(s =>
        searchRegex.test(s.student.firstName) ||
        searchRegex.test(s.student.lastName) ||
        searchRegex.test(s.student.email)
      );
    }

    return submissions;
  }

  /**
   * Get all submissions for a classroom (Professor)
   */
  async getClassroomSubmissions(classroomId, professorId, filters = {}) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    // Verify ownership
    if (classroom.owner.toString() !== professorId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    const { status, assignmentId } = filters;

    let query = { classroom: classroomId };

    if (status) {
      query.status = status;
    }

    if (assignmentId) {
      query.assignment = assignmentId;
    }

    return await Submission.find(query)
      .populate('student', 'firstName lastName email')
      .populate('assignment', 'title dueDate points')
      .populate('gradedBy', 'firstName lastName')
      .sort({ submittedAt: -1 });
  }

  /**
   * Get submission for grading (Professor)
   */
  async getSubmissionForGrading(submissionId, professorId) {
    const submission = await Submission.findById(submissionId)
      .populate('student', 'firstName lastName email avatar')
      .populate({
        path: 'assignment',
        select: 'title dueDate points instructions',
        populate: { path: 'classroom', select: 'name owner' }
      })
      .populate('gradedBy', 'firstName lastName');

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify professor owns the classroom
    if (submission.assignment.classroom.owner.toString() !== professorId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    return submission;
  }

  /**
   * Grade submission (Professor)
   */
  async gradeSubmission(submissionId, professorId, gradeData) {
    const submission = await Submission.findById(submissionId)
      .populate({
        path: 'assignment',
        populate: { path: 'classroom', select: 'owner' }
      });

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    // Verify professor owns the classroom
    if (submission.assignment.classroom.owner.toString() !== professorId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    // Validate grade based on assignment points
    const assignment = submission.assignment;

    if (gradeData.score !== undefined && gradeData.score > assignment.points) {
      throw new BadRequestError(`Score cannot exceed ${assignment.points} points`);
    }

    // Set maxScore from assignment
    gradeData.maxScore = assignment.points;

    // Grade the submission
    await submission.gradeSubmission(gradeData, professorId);

    return await submission.populate([
      { path: 'student', select: 'firstName lastName email' },
      { path: 'assignment', select: 'title points' }
    ]);
  }

  /**
   * Return graded submission to student
   */
  async returnSubmission(submissionId, professorId) {
    const submission = await this.getSubmissionForGrading(submissionId, professorId);

    if (submission.status !== 'graded') {
      throw new BadRequestError('Submission must be graded before returning');
    }

    await submission.returnToStudent();
    return submission;
  }

  /**
   * Get submission statistics
   */
  async getSubmissionStatistics(assignmentId, professorId) {
    const assignment = await Assignment.findById(assignmentId)
      .populate('classroom');

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership
    if (assignment.classroom.owner.toString() !== professorId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    const stats = await Submission.getSubmissionStats(assignmentId);
    const gradeDistribution = await Submission.getGradeDistribution(assignmentId);

    // Get average grade
    const gradedSubmissions = await Submission.find({
      assignment: assignmentId,
      'grade.percentage': { $ne: null }
    }).select('grade.percentage');

    const avgGrade = gradedSubmissions.length > 0
      ? (gradedSubmissions.reduce((sum, s) => sum + s.grade.percentage, 0) / gradedSubmissions.length).toFixed(2)
      : 0;

    return {
      ...stats,
      gradeDistribution,
      averageGrade: avgGrade
    };
  }

  /**
   * Export submissions to CSV
   */
  async exportSubmissionsCSV(assignmentId, professorId) {
    const assignment = await Assignment.findById(assignmentId)
      .populate('classroom');

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Verify ownership
    if (assignment.classroom.owner.toString() !== professorId.toString()) {
      throw new ForbiddenError('Access denied');
    }

    const submissions = await Submission.find({ assignment: assignmentId })
      .populate('student', 'firstName lastName email')
      .sort({ 'student.lastName': 1, 'student.firstName': 1 });

    // Format for CSV
    const csvData = submissions.map(s => ({
      'Student Name': `${s.student.lastName}, ${s.student.firstName}`,
      'Email': s.student.email,
      'Status': s.status,
      'Submitted At': s.submittedAt ? s.submittedAt.toISOString() : 'Not submitted',
      'Is Late': s.isLate ? 'Yes' : 'No',
      'Score': s.grade.score !== null ? s.grade.score : '',
      'Max Score': s.grade.maxScore !== null ? s.grade.maxScore : '',
      'Percentage': s.grade.percentage !== null ? s.grade.percentage : '',
      'Graded At': s.gradedAt ? s.gradedAt.toISOString() : '',
      'Feedback': s.feedback || ''
    }));

    return csvData;
  }
}

module.exports = new SubmissionService();
