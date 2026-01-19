const { body, param } = require('express-validator');
const validate = require('../middleware/validate');

exports.classroomIdParam = [
  param('classroomId')
    .isMongoId()
    .withMessage('Invalid classroom ID')
];

exports.createAssignmentValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description cannot exceed 5000 characters'),

  body('instructions')
    .optional()
    .trim()
    .isLength({ max: 10000 })
    .withMessage('Instructions cannot exceed 10000 characters'),

  body('classroom')
    .notEmpty()
    .withMessage('Classroom is required')
    .isMongoId()
    .withMessage('Invalid classroom ID'),

  body('topic')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Topic cannot exceed 100 characters'),

  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid due date format')
    .custom((value) => {
      if (new Date(value) < new Date()) {
        throw new Error('Due date cannot be in the past');
      }
      return true;
    }),

  body('points')
    .optional()
    .isInt({ min: 0, max: 1000 })
    .withMessage('Points must be between 0 and 1000'),

  validate
];

exports.updateAssignmentValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description cannot exceed 5000 characters'),

  body('dueDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid due date format'),

  body('points')
    .optional()
    .isInt({ min: 0, max: 1000 })
    .withMessage('Points must be between 0 and 1000'),

  validate
];