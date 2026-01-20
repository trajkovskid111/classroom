const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');

exports.createSubmissionValidation = [
  body('assignmentId')
    .notEmpty()
    .withMessage('Assignment ID is required')
    .isMongoId()
    .withMessage('Invalid assignment ID'),
  validate
];

exports.updateSubmissionValidation = [
  body('content')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Content cannot exceed 5000 characters'),
  validate
];

exports.submissionIdValidation = [
  param('id')
    .isMongoId()
    .withMessage('Invalid submission ID'),
  validate
];

exports.getSubmissionsValidation = [
  query('classroomId')
    .optional()
    .isMongoId()
    .withMessage('Invalid classroom ID'),
  query('status')
    .optional()
    .isIn(['draft', 'submitted', 'graded', 'returned'])
    .withMessage('Invalid status'),
  validate
];

exports.gradeSubmissionValidation = [
  body('score')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Score must be a positive number'),
  body('percentage')
    .optional()
    .isFloat({ min: 0, max: 100 })
    .withMessage('Percentage must be between 0 and 100'),
  body('letterGrade')
    .optional()
    .isIn(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F'])
    .withMessage('Invalid letter grade'),
  body('passFail')
    .optional()
    .isIn(['pass', 'fail'])
    .withMessage('Pass/Fail must be either pass or fail'),
  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Feedback cannot exceed 2000 characters'),
  validate
];

module.exports = exports;
