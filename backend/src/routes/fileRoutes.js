const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const { setUploadContext, upload, handleUploadError } = require('../middleware/fileUpload');

// All routes require authentication
router.use(protect);

/**
 * @swagger
 * /api/v1/files/upload/assignment/{assignmentId}:
 *   post:
 *     summary: Upload files for an assignment
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Files uploaded successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Forbidden
 */
router.post(
  '/upload/assignment/:assignmentId',
  setUploadContext('assignment'),
  upload.array('files', 5),
  handleUploadError,
  fileController.uploadAssignmentFiles
);

/**
 * @swagger
 * /api/v1/files/upload/submission/{assignmentId}:
 *   post:
 *     summary: Upload files for a submission
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               files:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Submission files uploaded successfully
 *       400:
 *         description: Bad request
 *       403:
 *         description: Forbidden
 */
router.post(
  '/upload/submission/:assignmentId',
  setUploadContext('submission'),
  upload.array('files', 5),
  handleUploadError,
  fileController.uploadSubmissionFiles
);

/**
 * @swagger
 * /api/v1/files/{fileId}/download:
 *   get:
 *     summary: Download a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File downloaded successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: File not found
 */
router.get('/:fileId/download', fileController.downloadFile);

/**
 * @swagger
 * /api/v1/files/{fileId}:
 *   get:
 *     summary: Get file metadata
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File metadata retrieved successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: File not found
 */
router.get('/:fileId', fileController.getFile);

/**
 * @swagger
 * /api/v1/files/assignment/{assignmentId}:
 *   get:
 *     summary: Get all files for an assignment
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Assignment files retrieved successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Assignment not found
 */
router.get('/assignment/:assignmentId', fileController.getAssignmentFiles);

/**
 * @swagger
 * /api/v1/files/submission/{assignmentId}:
 *   get:
 *     summary: Get submission files for an assignment (professor only)
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: assignmentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Submission files retrieved successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Assignment not found
 */
router.get('/submission/:assignmentId', fileController.getSubmissionFiles);

/**
 * @swagger
 * /api/v1/files/{fileId}:
 *   delete:
 *     summary: Delete a file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: fileId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: File not found
 */
router.delete('/:fileId', fileController.deleteFile);

/**
 * @swagger
 * /api/v1/files/stats/classroom/{classroomId}:
 *   get:
 *     summary: Get file statistics for a classroom (professor only)
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File statistics retrieved successfully
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Classroom not found
 */
router.get('/stats/classroom/:classroomId', fileController.getClassroomFileStats);

module.exports = router;