const { ForbiddenError, NotFoundError } = require('../utils/customErrors');
const asyncHandler = require('./asyncHandler');

/**
 * Check if user is classroom owner (professor who created it)
 */
const isClassroomOwner = (classroomField = 'classroomId') => {
  return asyncHandler(async (req, res, next) => {
    const Classroom = require('../models/Classroom'); // Will be created in Task 09
    const classroomId = req.params[classroomField] || req.body[classroomField];

    if (!classroomId) {
      throw new NotFoundError('Classroom ID not provided');
    }

    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    // Check if user is the owner
    if (classroom.owner.toString() !== req.user.id.toString()) {
      throw new ForbiddenError('Only the classroom owner can perform this action');
    }

    // Attach classroom to request for later use
    req.classroom = classroom;
    next();
  });
};

/**
 * Check if user is enrolled in classroom
 */
const isEnrolled = (classroomField = 'classroomId') => {
  return asyncHandler(async (req, res, next) => {
    const Classroom = require('../models/Classroom');
    const classroomId = req.params[classroomField] || req.body[classroomField];

    if (!classroomId) {
      throw new NotFoundError('Classroom ID not provided');
    }

    const classroom = await Classroom.findById(classroomId);

    if (!classroom) {
      throw new NotFoundError('Classroom not found');
    }

    // Check if user is owner or enrolled
    const isOwner = classroom.owner.toString() === req.user.id.toString();
    const isStudent = classroom.students.some(
      student => student.toString() === req.user.id.toString()
    );

    if (!isOwner && !isStudent) {
      throw new ForbiddenError('You are not enrolled in this classroom');
    }

    req.classroom = classroom;
    next();
  });
};

/**
 * Check if user can access classroom (owner or enrolled student)
 */
const canAccessClassroom = (classroomField = 'classroomId') => {
  return isEnrolled(classroomField);
};

module.exports = {
  isClassroomOwner,
  isEnrolled,
  canAccessClassroom
};