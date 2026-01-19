const asyncHandler = require('../middleware/asyncHandler');
const { SuccessResponse } = require('../utils/responseFormatter');
const fileService = require('../services/fileService');

/**
 * Upload files for an assignment
 */
exports.uploadAssignmentFiles = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const files = req.files;
  const userId = req.user._id;

  if (!files || files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No files provided'
    });
  }

  const uploadedFiles = await fileService.uploadAssignmentFiles(
    assignmentId,
    files,
    userId
  );

  new SuccessResponse(
    'Files uploaded successfully',
    { files: uploadedFiles }
  ).send(res);
});

/**
 * Upload files for a submission
 */
exports.uploadSubmissionFiles = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const files = req.files;
  const userId = req.user._id;

  if (!files || files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No files provided'
    });
  }

  const uploadedFiles = await fileService.uploadSubmissionFiles(
    assignmentId,
    files,
    userId
  );

  new SuccessResponse(
    'Submission files uploaded successfully',
    { files: uploadedFiles }
  ).send(res);
});

/**
 * Download a file
 */
exports.downloadFile = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  const userId = req.user._id;

  const file = await fileService.getFileById(fileId, userId);

  // Check if file exists on disk
  const fs = require('fs');
  if (!fs.existsSync(file.path)) {
    return res.status(404).json({
      success: false,
      message: 'File not found on disk'
    });
  }

  // Set headers for file download
  res.setHeader('Content-Type', file.mimetype);
  res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
  res.setHeader('Content-Length', file.size);

  // Stream the file
  const fileStream = fs.createReadStream(file.path);
  fileStream.pipe(res);

  fileStream.on('error', (error) => {
    console.error('Error streaming file:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error downloading file'
      });
    }
  });
});

/**
 * Get file metadata
 */
exports.getFile = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  const userId = req.user._id;

  const file = await fileService.getFileById(fileId, userId);

  new SuccessResponse('File retrieved successfully', { file }).send(res);
});

/**
 * Get all files for an assignment
 */
exports.getAssignmentFiles = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const userId = req.user._id;

  const files = await fileService.getAssignmentFiles(assignmentId, userId);

  new SuccessResponse('Assignment files retrieved successfully', { files }).send(res);
});

/**
 * Get submission files for an assignment (professor only)
 */
exports.getSubmissionFiles = asyncHandler(async (req, res) => {
  const { assignmentId } = req.params;
  const userId = req.user._id;

  const files = await fileService.getSubmissionFiles(assignmentId, userId);

  new SuccessResponse('Submission files retrieved successfully', { files }).send(res);
});

/**
 * Delete a file
 */
exports.deleteFile = asyncHandler(async (req, res) => {
  const { fileId } = req.params;
  const userId = req.user._id;

  const result = await fileService.deleteFileById(fileId, userId);

  new SuccessResponse(result.message).send(res);
});

/**
 * Get file statistics for a classroom
 */
exports.getClassroomFileStats = asyncHandler(async (req, res) => {
  const { classroomId } = req.params;
  const userId = req.user._id;

  const stats = await fileService.getClassroomFileStats(classroomId, userId);

  new SuccessResponse('File statistics retrieved successfully', { stats }).send(res);
});