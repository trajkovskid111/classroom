const express = require('express');
const router = express.Router();
const submissionController = require('../controllers/submissionController');
const { protect, studentOnly, professorOnly } = require('../middleware/authMiddleware');
const {
  createSubmissionValidation,
  updateSubmissionValidation,
  submissionIdValidation,
  getSubmissionsValidation,
  gradeSubmissionValidation
} = require('../validators/submissionValidator');

// All routes require authentication
router.use(protect);

/**
 * Student routes
 */
router.post(
  '/',
  studentOnly,
  createSubmissionValidation,
  submissionController.createOrGetDraft
);

router.get(
  '/my',
  studentOnly,
  getSubmissionsValidation,
  submissionController.getMySubmissions
);

router.get(
  '/:id',
  submissionIdValidation,
  submissionController.getSubmission
);

router.put(
  '/:id',
  studentOnly,
  submissionIdValidation,
  updateSubmissionValidation,
  submissionController.updateSubmission
);

router.delete(
  '/:id',
  studentOnly,
  submissionIdValidation,
  submissionController.deleteSubmission
);

router.post(
  '/:id/submit',
  studentOnly,
  submissionIdValidation,
  submissionController.submitSubmission
);

/**
 * Resubmission routes
 */
router.get(
  '/:id/resubmission/check',
  studentOnly,
  submissionIdValidation,
  submissionController.checkResubmission
);

router.post(
  '/:id/resubmit',
  studentOnly,
  submissionIdValidation,
  submissionController.requestResubmission
);

/**
 * Professor routes - grading
 */
router.get(
  '/:id/grade',
  professorOnly,
  submissionIdValidation,
  submissionController.getSubmissionForGrading
);

router.post(
  '/:id/grade',
  professorOnly,
  submissionIdValidation,
  gradeSubmissionValidation,
  submissionController.gradeSubmission
);

router.post(
  '/:id/return',
  professorOnly,
  submissionIdValidation,
  submissionController.returnSubmission
);

module.exports = router;
