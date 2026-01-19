const asyncHandler = require('../middleware/asyncHandler');
const { SuccessResponse } = require('../utils/responseFormatter');
const fileService = require('../services/fileService');
const { BadRequestError, NotFoundError } = require('../utils/customErrors');

/**
 * @swagger
 * /api/v1/files/upload:
 *   post:
 *     summary: Upload file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - contextType
 *               - contextId
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *               contextType:
 *                 type: string
 *                 enum: [assignment, submission]
 *               contextId:
 *                 type: string
 *               assignmentId:
 *                 type: string
 *     responses:
 *       201:
 *         description: File uploaded successfully
 */
exports.uploadFile = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new BadRequestError('No file uploaded');
  }

  const { contextType, contextId, assignmentId } = req.body;

  const file = await fileService.uploadFile(
    req.file,
    req.user._id,
    { contextType, contextId, assignmentId }
  );

  new SuccessResponse('File uploaded successfully', file, 201).send(res);
});

/**
 * @swagger
 * /api/v1/files/{id}:
 *   get:
 *     summary: Get file details
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.getFile = asyncHandler(async (req, res) => {
  const file = await fileService.getFileById(
    req.params.id,
    req.user._id,
    req.user.role
  );

  new SuccessResponse('File retrieved successfully', file).send(res);
});

/**
 * @swagger
 * /api/v1/files/{id}/download:
 *   get:
 *     summary: Download file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.downloadFile = asyncHandler(async (req, res) => {
  const file = await fileService.getFileById(
    req.params.id,
    req.user._id,
    req.user.role
  );

  // Check if file exists on filesystem
  const fs = require('fs');
  if (!fs.existsSync(file.path)) {
    throw new NotFoundError('File not found on server');
  }

  // Set headers for download
  res.setHeader('Content-Type', file.mimetype);
  res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
  res.setHeader('Content-Length', file.size);

  // Stream file
  const fileStream = fs.createReadStream(file.path);
  fileStream.pipe(res);
});

/**
 * @swagger
 * /api/v1/files/{id}/token:
 *   get:
 *     summary: Generate download token
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.generateDownloadToken = asyncHandler(async (req, res) => {
  // Verify access first
  await fileService.getFileById(req.params.id, req.user._id, req.user.role);

  const tokenData = fileService.generateDownloadToken(req.params.id, req.user._id);

  new SuccessResponse('Download token generated', tokenData).send(res);
});

/**
 * @swagger
 * /api/v1/files/{id}:
 *   delete:
 *     summary: Delete file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.deleteFile = asyncHandler(async (req, res) => {
  const result = await fileService.deleteFile(
    req.params.id,
    req.user._id,
    req.user.role
  );

  new SuccessResponse(result.message, null).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}/files:
 *   get:
 *     summary: Get assignment files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.getAssignmentFiles = asyncHandler(async (req, res) => {
  const files = await fileService.getAssignmentFiles(
    req.params.id,
    req.user._id,
    req.user.role
  );

  new SuccessResponse('Assignment files retrieved', files).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/files:
 *   get:
 *     summary: Get submission files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.getSubmissionFiles = asyncHandler(async (req, res) => {
  const files = await fileService.getSubmissionFiles(
    req.params.id,
    req.user._id,
    req.user.role
  );

  new SuccessResponse('Submission files retrieved', files).send(res);
});

/**
 * @swagger
 * /api/v1/classrooms/{id}/files/stats:
 *   get:
 *     summary: Get file statistics for classroom
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 */
exports.getFileStats = asyncHandler(async (req, res) => {
  const stats = await fileService.getFileStats(req.params.id, req.user._id);

  new SuccessResponse('File statistics retrieved', stats).send(res);
});