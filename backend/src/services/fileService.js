const File = require('../models/File');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Classroom = require('../models/Classroom');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');
const { NotFoundError, ForbiddenError, BadRequestError } = require('../utils/customErrors');
const storageQuotaService = require('./storageQuotaService');

class FileService {
  /**
   * Upload file with context (assignment or submission)
   */
  async uploadFile(fileData, userId, context) {
    const { filename, path: tempFilePath, mimetype, size, originalname } = fileData;
    const { contextType, contextId, assignmentId } = context;

    // Validate context
    if (!['assignment', 'submission'].includes(contextType)) {
      throw new BadRequestError('Invalid context type');
    }

    if (!contextId || contextId === 'undefined') {
      throw new BadRequestError('Invalid context ID');
    }

    // Get classroom ID and determine final path
    let classroomId;
    let finalPath;

    if (contextType === 'assignment') {
      const assignment = await Assignment.findById(contextId).populate('classroom');
      if (!assignment) {
        throw new NotFoundError('Assignment not found');
      }
      classroomId = assignment.classroom._id;

      // Only professor can upload assignment files
      if (!assignment.classroom.owner.equals(userId)) {
        throw new ForbiddenError('Only classroom owner can upload assignment files');
      }

      // Create assignment-specific directory
      const assignmentDir = path.join(__dirname, '../../uploads/assignments', contextId);
      try {
        await fs.mkdir(assignmentDir, { recursive: true });
      } catch (error) {
        // Directory might already exist, continue
      }
      finalPath = path.join(assignmentDir, filename);
    } else if (contextType === 'submission') {
      // For submissions, assignmentId should be provided
      const assignment = await Assignment.findById(assignmentId).populate('classroom');
      if (!assignment) {
        throw new NotFoundError('Assignment not found');
      }
      classroomId = assignment.classroom._id;

      // Create submission-specific directory
      const submissionDir = path.join(__dirname, '../../uploads/submissions', contextId);
      try {
        await fs.mkdir(submissionDir, { recursive: true });
      } catch (error) {
        // Directory might already exist, continue
      }
      finalPath = path.join(submissionDir, filename);
    }

    // Check storage quota
    await storageQuotaService.canUploadFile(classroomId, size);

    // Move file from temp to final location
    try {
      await fs.rename(tempFilePath, finalPath);
    } catch (error) {
      throw new BadRequestError('Failed to save file');
    }

    // Create file record
    const file = await File.create({
      filename,
      originalName: originalname,
      path: finalPath,
      mimetype,
      size,
      uploadedBy: userId,
      contextType,
      contextId,
      classroom: classroomId,
      assignment: assignmentId || contextId
    });

    return file;
  }

  /**
   * Get file by ID with authorization check
   */
  async getFileById(fileId, userId, userRole) {
    const file = await File.findById(fileId)
      .populate('uploadedBy', 'firstName lastName email')
      .populate('assignment');

    if (!file) {
      throw new NotFoundError('File not found');
    }

    // Check authorization
    const hasAccess = await this.checkFileAccess(file, userId, userRole);
    if (!hasAccess) {
      throw new ForbiddenError('You do not have access to this file');
    }

    return file;
  }

  /**
   * Check if user has access to file
   */
  async checkFileAccess(file, userId, userRole) {
    // File uploader always has access
    if (file.uploadedBy.toString() === userId) {
      return true;
    }

    // Get assignment and classroom
    const assignment = await Assignment.findById(file.assignment)
      .populate('classroom');

    if (!assignment) {
      return false;
    }

    const classroom = assignment.classroom;

    // Professor (owner) has access to all files
    if (userRole === 'professor' && classroom.owner.equals(userId)) {
      return true;
    }

    // Students have access if enrolled in classroom
    if (userRole === 'student' && classroom.isStudentEnrolled(userId)) {
      return true;
    }

    return false;
  }

  /**
   * Delete file
   */
  async deleteFile(fileId, userId, userRole) {
    const file = await this.getFileById(fileId, userId, userRole);

    // Only uploader or professor can delete
    // uploadedBy is populated, so we need to access _id
    const uploaderId = file.uploadedBy._id || file.uploadedBy;
    const canDelete = uploaderId.toString() === userId.toString() || userRole === 'professor';

    if (!canDelete) {
      throw new ForbiddenError('You do not have permission to delete this file');
    }

    // Delete from filesystem
    try {
      await fs.unlink(file.path);
    } catch (err) {
      // Log error but continue - file record should be deleted even if physical file missing
      console.error('Error deleting physical file:', err);
    }

    // Delete from database
    await file.deleteOne();

    return { message: 'File deleted successfully' };
  }

  /**
   * Get files by assignment
   */
  async getAssignmentFiles(assignmentId, userId, userRole) {
    const assignment = await Assignment.findById(assignmentId)
      .populate({
        path: 'classroom',
        populate: {
          path: 'students',
          select: '_id'
        }
      });

    if (!assignment) {
      throw new NotFoundError('Assignment not found');
    }

    // Professors can access files for assignments in their classrooms
    // Students can access files for assignments in classrooms they're enrolled in
    let hasAccess = false;

    if (userRole === 'professor') {
      // Professors have access to assignments in classrooms they own
      hasAccess = assignment.classroom.owner.toString() === userId.toString();
    } else if (userRole === 'student') {
      // Students have access to assignments in classrooms they're enrolled in
      hasAccess = assignment.classroom.isStudentEnrolled(userId);
    }

    if (!hasAccess) {
      throw new ForbiddenError('You do not have access to this assignment');
    }

    const files = await File.find({
      assignment: assignmentId,
      contextType: 'assignment'
    }).populate('uploadedBy', 'firstName lastName email');

    // Always return an array (empty if no files found)
    return files || [];
  }

  /**
   * Get files by submission
   */
  async getSubmissionFiles(submissionId, userId, userRole) {
    const submission = await Submission.findById(submissionId)
      .populate({
        path: 'assignment',
        populate: {
          path: 'classroom'
        }
      });

    if (!submission) {
      throw new NotFoundError('Submission not found');
    }

    const assignment = submission.assignment;
    const classroom = assignment.classroom;

    // Check access rights
    let hasAccess = false;

    if (userRole === 'professor') {
      // Professors can access submissions in classrooms they own
      hasAccess = classroom.owner.toString() === userId.toString();
    } else if (userRole === 'student') {
      // Students can only access their own submissions
      hasAccess = submission.student.toString() === userId.toString();
    }

    if (!hasAccess) {
      throw new ForbiddenError('You do not have access to this submission');
    }

    const files = await File.find({
      contextType: 'submission',
      contextId: submissionId
    }).populate('uploadedBy', 'firstName lastName email');

    // Always return an array (empty if no files found)
    return files || [];
  }

  /**
   * Generate temporary download token
   */
  generateDownloadToken(fileId, userId) {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = Date.now() + 15 * 60 * 1000; // 15 minutes

    // Store token in memory or Redis (simplified version)
    // In production, use Redis for token storage
    if (!global.downloadTokens) {
      global.downloadTokens = new Map();
    }

    global.downloadTokens.set(token, {
      fileId,
      userId,
      expires
    });

    return { token, expires };
  }

  /**
   * Validate download token
   */
  validateDownloadToken(token) {
    if (!global.downloadTokens) {
      return null;
    }

    const tokenData = global.downloadTokens.get(token);

    if (!tokenData) {
      return null;
    }

    if (Date.now() > tokenData.expires) {
      global.downloadTokens.delete(token);
      return null;
    }

    return tokenData;
  }

  /**
   * Get file statistics
   */
  async getFileStats(classroomId, userId) {
    const classroom = await Classroom.findById(classroomId);

    if (!classroom || !classroom.owner.equals(userId)) {
      throw new ForbiddenError('Access denied');
    }

    const assignments = await Assignment.find({ classroom: classroomId });
    const assignmentIds = assignments.map(a => a._id);

    const stats = await File.aggregate([
      {
        $match: { assignment: { $in: assignmentIds } }
      },
      {
        $group: {
          _id: '$contextType',
          count: { $sum: 1 },
          totalSize: { $sum: '$size' }
        }
      }
    ]);

    return stats;
  }
}

module.exports = new FileService();