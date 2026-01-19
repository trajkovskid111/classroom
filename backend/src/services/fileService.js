const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { NotFoundError, ForbiddenError } = require('../utils/customErrors');
const { deleteFile, getFileMetadata } = require('../middleware/fileUpload');
const File = require('../models/File');
const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');

/**
 * Upload files for an assignment
 */
const uploadAssignmentFiles = async (assignmentId, files, userId) => {
  // Verify assignment exists and user has access
  const assignment = await Assignment.findById(assignmentId)
    .populate('classroom');

  if (!assignment) {
    throw new NotFoundError('Assignment not found');
  }

  // Check if user is the professor of the classroom
  if (assignment.classroom.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('Only the professor can upload assignment files');
  }

  const uploadedFiles = [];

  for (const file of files) {
    const fileMetadata = getFileMetadata(file);

    // Create file record in database
    const fileRecord = await File.create({
      filename: fileMetadata.filename,
      originalName: fileMetadata.originalName,
      mimetype: fileMetadata.mimetype,
      size: fileMetadata.size,
      path: fileMetadata.path,
      uploadedBy: userId,
      assignment: assignmentId,
      classroom: assignment.classroom._id,
      type: 'assignment'
    });

    uploadedFiles.push(fileRecord);
  }

  return uploadedFiles;
};

/**
 * Upload files for a submission
 */
const uploadSubmissionFiles = async (assignmentId, files, userId) => {
  // Verify assignment exists
  const assignment = await Assignment.findById(assignmentId)
    .populate('classroom');

  if (!assignment) {
    throw new NotFoundError('Assignment not found');
  }

  // Check if user is enrolled in the classroom
  const isEnrolled = assignment.classroom.students.some(
    student => student.toString() === userId.toString()
  );

  if (!isEnrolled) {
    throw new ForbiddenError('You are not enrolled in this classroom');
  }

  // Check if assignment allows submissions
  if (!assignment.allowSubmissions) {
    throw new ForbiddenError('This assignment does not allow submissions');
  }

  // Check deadline
  if (assignment.deadline && new Date() > assignment.deadline) {
    throw new ForbiddenError('Assignment deadline has passed');
  }

  const uploadedFiles = [];

  for (const file of files) {
    const fileMetadata = getFileMetadata(file);

    // Create file record in database
    const fileRecord = await File.create({
      filename: fileMetadata.filename,
      originalName: fileMetadata.originalName,
      mimetype: fileMetadata.mimetype,
      size: fileMetadata.size,
      path: fileMetadata.path,
      uploadedBy: userId,
      assignment: assignmentId,
      classroom: assignment.classroom._id,
      type: 'submission'
    });

    uploadedFiles.push(fileRecord);
  }

  return uploadedFiles;
};

/**
 * Get file by ID with authorization check
 */
const getFileById = async (fileId, userId) => {
  const file = await File.findById(fileId)
    .populate('assignment')
    .populate('classroom')
    .populate('uploadedBy', 'firstName lastName email');

  if (!file) {
    throw new NotFoundError('File not found');
  }

  // Check access permissions
  const hasAccess = await checkFileAccess(file, userId);
  if (!hasAccess) {
    throw new ForbiddenError('You do not have permission to access this file');
  }

  return file;
};

/**
 * Check if user has access to a file
 */
const checkFileAccess = async (file, userId) => {
  // Professor of the classroom can access all files
  if (file.classroom.owner.toString() === userId.toString()) {
    return true;
  }

  // Students can access assignment files and their own submissions
  if (file.type === 'assignment') {
    // Students can access assignment files if enrolled
    return file.classroom.students.some(
      student => student.toString() === userId.toString()
    );
  } else if (file.type === 'submission') {
    // Students can only access their own submissions
    return file.uploadedBy._id.toString() === userId.toString();
  }

  return false;
};

/**
 * Get all files for an assignment
 */
const getAssignmentFiles = async (assignmentId, userId) => {
  const assignment = await Assignment.findById(assignmentId)
    .populate('classroom');

  if (!assignment) {
    throw new NotFoundError('Assignment not found');
  }

  // Check access
  const isProfessor = assignment.classroom.owner.toString() === userId.toString();
  const isEnrolled = assignment.classroom.students.some(
    student => student.toString() === userId.toString()
  );

  if (!isProfessor && !isEnrolled) {
    throw new ForbiddenError('You do not have access to this assignment');
  }

  const files = await File.find({
    assignment: assignmentId,
    type: 'assignment'
  }).populate('uploadedBy', 'firstName lastName email');

  return files;
};

/**
 * Get submission files for an assignment (professor only)
 */
const getSubmissionFiles = async (assignmentId, userId) => {
  const assignment = await Assignment.findById(assignmentId)
    .populate('classroom');

  if (!assignment) {
    throw new NotFoundError('Assignment not found');
  }

  // Only professor can view all submissions
  if (assignment.classroom.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('Only the professor can view submission files');
  }

  const files = await File.find({
    assignment: assignmentId,
    type: 'submission'
  })
  .populate('uploadedBy', 'firstName lastName email')
  .sort({ uploadedAt: -1 });

  return files;
};

/**
 * Delete a file
 */
const deleteFileById = async (fileId, userId) => {
  const file = await File.findById(fileId)
    .populate('assignment')
    .populate('classroom');

  if (!file) {
    throw new NotFoundError('File not found');
  }

  // Check permissions
  const isOwner = file.uploadedBy.toString() === userId.toString();
  const isProfessor = file.classroom.owner.toString() === userId.toString();

  if (!isOwner && !isProfessor) {
    throw new ForbiddenError('You do not have permission to delete this file');
  }

  // Delete physical file
  const deleted = deleteFile(file.path);
  if (!deleted) {
    console.warn(`Failed to delete physical file: ${file.path}`);
  }

  // Delete database record
  await File.findByIdAndDelete(fileId);

  return { message: 'File deleted successfully' };
};

/**
 * Generate download token for secure file access
 */
const generateDownloadToken = (fileId, userId) => {
  const payload = {
    fileId,
    userId,
    type: 'file_download',
    exp: Math.floor(Date.now() / 1000) + (15 * 60) // 15 minutes
  };

  const token = crypto.randomBytes(32).toString('hex');
  // In production, you'd want to sign this token properly
  // For now, we'll use a simple approach

  return token;
};

/**
 * Validate download token
 */
const validateDownloadToken = (token) => {
  // In production, implement proper token validation
  return true;
};

/**
 * Get file statistics for a classroom
 */
const getClassroomFileStats = async (classroomId, userId) => {
  const classroom = await Classroom.findById(classroomId);

  if (!classroom) {
    throw new NotFoundError('Classroom not found');
  }

  // Only professor can view stats
  if (classroom.owner.toString() !== userId.toString()) {
    throw new ForbiddenError('Only the professor can view file statistics');
  }

  const stats = await File.aggregate([
    { $match: { classroom: classroom._id } },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalSize: { $sum: '$size' }
      }
    }
  ]);

  return {
    totalFiles: stats.reduce((sum, stat) => sum + stat.count, 0),
    totalSize: stats.reduce((sum, stat) => sum + stat.totalSize, 0),
    byType: stats
  };
};

module.exports = {
  uploadAssignmentFiles,
  uploadSubmissionFiles,
  getFileById,
  checkFileAccess,
  getAssignmentFiles,
  getSubmissionFiles,
  deleteFileById,
  generateDownloadToken,
  validateDownloadToken,
  getClassroomFileStats
};