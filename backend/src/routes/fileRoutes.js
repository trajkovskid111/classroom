const express = require('express');
const router = express.Router();
const fileController = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/fileUpload');

// All routes require authentication
router.use(protect);

/**
 * File upload
 */
router.post('/upload', upload.single('file'), fileController.uploadFile);

/**
 * File operations
 */
router.get('/:id', fileController.getFile);
router.get('/:id/download', fileController.downloadFile);
router.get('/:id/token', fileController.generateDownloadToken);
router.delete('/:id', fileController.deleteFile);

/**
 * Context-based file retrieval
 */
router.get('/assignments/:id/files', fileController.getAssignmentFiles);
router.get('/submissions/:id/files', fileController.getSubmissionFiles);

/**
 * Statistics
 */
router.get('/classrooms/:id/stats', fileController.getFileStats);

module.exports = router;