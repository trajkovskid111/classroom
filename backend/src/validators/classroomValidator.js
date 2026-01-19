const { body, param } = require('express-validator');

exports.createClassroomRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Classroom name is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Classroom name must be between 3 and 100 characters'),
  
  body('section')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Section cannot exceed 50 characters'),
  
  body('subject')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Subject cannot exceed 100 characters'),
  
  body('room')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Room cannot exceed 50 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('coverColor')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Invalid color format. Use hex color (e.g., #1976d2)')
];

exports.updateClassroomRules = [
  param('id')
    .isMongoId()
    .withMessage('Invalid classroom ID'),
  
  body('name')
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Classroom name must be between 3 and 100 characters'),
  
  body('section')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Section cannot exceed 50 characters'),
  
  body('subject')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Subject cannot exceed 100 characters'),
  
  body('room')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Room cannot exceed 50 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  
  body('coverColor')
    .optional()
    .matches(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/)
    .withMessage('Invalid color format. Use hex color (e.g., #1976d2)')
];

exports.updateSettingsRules = [
  param('id')
    .isMongoId()
    .withMessage('Invalid classroom ID'),
  
  body('allowStudentComments')
    .optional()
    .isBoolean()
    .withMessage('allowStudentComments must be a boolean'),
  
  body('allowStudentPosts')
    .optional()
    .isBoolean()
    .withMessage('allowStudentPosts must be a boolean'),
  
  body('notifyOnNewAssignment')
    .optional()
    .isBoolean()
    .withMessage('notifyOnNewAssignment must be a boolean'),
  
  body('notifyOnNewAnnouncement')
    .optional()
    .isBoolean()
    .withMessage('notifyOnNewAnnouncement must be a boolean'),
  
  body('showGradesImmediately')
    .optional()
    .isBoolean()
    .withMessage('showGradesImmediately must be a boolean')
];

exports.joinClassroomRules = [
  body('inviteCode')
    .trim()
    .notEmpty()
    .withMessage('Invite code is required')
    .isLength({ min: 6, max: 6 })
    .withMessage('Invite code must be 6 characters')
    .matches(/^[A-Z0-9]+$/)
    .withMessage('Invalid invite code format')
];

exports.classroomIdParam = [
  param('id')
    .isMongoId()
    .withMessage('Invalid classroom ID')
];