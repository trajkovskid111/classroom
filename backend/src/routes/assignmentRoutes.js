const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { protect, professorOnly } = require('../middleware/authMiddleware');
const {
  createAssignmentValidation,
  updateAssignmentValidation
} = require('../validators/assignmentValidator');

// Professor routes
router.post(
  '/',
  protect,
  professorOnly,
  createAssignmentValidation,
  assignmentController.createAssignment
);

router.get(
  '/:id',
  protect,
  professorOnly,
  assignmentController.getAssignment
);

router.put(
  '/:id',
  protect,
  professorOnly,
  updateAssignmentValidation,
  assignmentController.updateAssignment
);

router.delete(
  '/:id',
  protect,
  professorOnly,
  assignmentController.deleteAssignment
);

router.patch(
  '/:id/publish',
  protect,
  professorOnly,
  assignmentController.publishAssignment
);

router.patch(
  '/:id/unpublish',
  protect,
  professorOnly,
  assignmentController.unpublishAssignment
);

module.exports = router;