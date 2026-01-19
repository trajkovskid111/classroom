const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const fileManagementController = require('../controllers/fileManagementController');
const { protect } = require('../middleware/authMiddleware');
const { professorOnly } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/fileUpload');

// All routes require authentication
router.use(protect);

/**
 * @swagger
 * tags:
 *   name: Files
 *   description: File upload and management endpoints
 */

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
 *       400:
 *         description: Bad request - missing file or invalid context
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.post('/upload', upload.single('file'), fileController.uploadFile);

/**
 * @swagger
 * /api/v1/files/{id}:
 *   get:
 *     summary: Get file information
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       200:
 *         description: File information retrieved
 *       404:
 *         description: File not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id', fileController.getFile);

/**
 * @swagger
 * /api/v1/files/{id}/download:
 *   get:
 *     summary: Download file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       200:
 *         description: File download
 *       404:
 *         description: File not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/download', fileController.downloadFile);

/**
 * @swagger
 * /api/v1/files/{id}/token:
 *   get:
 *     summary: Generate download token
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       200:
 *         description: Download token generated
 *       404:
 *         description: File not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/:id/token', fileController.generateDownloadToken);

/**
 * @swagger
 * /api/v1/files/{id}:
 *   delete:
 *     summary: Delete file
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: File ID
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       404:
 *         description: File not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.delete('/:id', fileController.deleteFile);

/**
 * @swagger
 * /api/v1/files/assignments/{id}/files:
 *   get:
 *     summary: Get assignment files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     responses:
 *       200:
 *         description: Assignment files retrieved
 *       404:
 *         description: Assignment not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/assignments/:id/files', fileController.getAssignmentFiles);

/**
 * @swagger
 * /api/v1/files/submissions/{id}/files:
 *   get:
 *     summary: Get submission files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Submission ID
 *     responses:
 *       200:
 *         description: Submission files retrieved
 *       404:
 *         description: Submission not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/submissions/:id/files', fileController.getSubmissionFiles);

/**
 * @swagger
 * /api/v1/files/classrooms/{id}/stats:
 *   get:
 *     summary: Get classroom file statistics
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: File statistics retrieved
 *       404:
 *         description: Classroom not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/classrooms/:id/stats', fileController.getFileStats);

/**
 * @swagger
 * /api/v1/files/classrooms/{id}/storage:
 *   get:
 *     summary: Get classroom storage usage
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Storage usage information retrieved
 *       404:
 *         description: Classroom not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/classrooms/:id/storage', professorOnly, fileManagementController.getClassroomStorage);

/**
 * @swagger
 * /api/v1/files/classrooms/{id}/orphaned:
 *   get:
 *     summary: Find orphaned files in classroom
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Orphaned files found
 *       404:
 *         description: Classroom not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.get('/classrooms/:id/orphaned', professorOnly, fileManagementController.findOrphanedFiles);

/**
 * @swagger
 * /api/v1/files/classrooms/{id}/orphaned:
 *   delete:
 *     summary: Clean orphaned files in classroom
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Orphaned files cleaned
 *       404:
 *         description: Classroom not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.delete('/classrooms/:id/orphaned', professorOnly, fileManagementController.cleanOrphanedFiles);

/**
 * @swagger
 * /api/v1/files/classrooms/{id}/archive:
 *   post:
 *     summary: Archive old submissions
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *       - in: query
 *         name: daysOld
 *         schema:
 *           type: integer
 *           default: 180
 *         description: Archive submissions older than this many days
 *     responses:
 *       200:
 *         description: Submissions archived successfully
 *       404:
 *         description: Classroom not found
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.post('/classrooms/:id/archive', professorOnly, fileManagementController.archiveOldSubmissions);

/**
 * @swagger
 * /api/v1/files/temp/cleanup:
 *   delete:
 *     summary: Clean temporary files
 *     tags: [Files]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: daysOld
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Delete temp files older than this many days
 *     responses:
 *       200:
 *         description: Temp files cleaned successfully
 *       403:
 *         description: Forbidden - insufficient permissions
 */
router.delete('/temp/cleanup', professorOnly, fileManagementController.cleanTempFiles);

module.exports = router;