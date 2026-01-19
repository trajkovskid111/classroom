const { ForbiddenError } = require('./customErrors');

/**
 * Check if user is professor
 */
const isProfessor = (user) => {
  return user && user.role === 'professor';
};

/**
 * Check if user is student
 */
const isStudent = (user) => {
  return user && user.role === 'student';
};

/**
 * Check if user owns resource
 */
const isOwner = (user, resourceUserId) => {
  return user && user.id.toString() === resourceUserId.toString();
};

/**
 * Check if user can modify resource
 * Professors can modify anything, students can only modify their own
 */
const canModify = (user, resourceUserId) => {
  return isProfessor(user) || isOwner(user, resourceUserId);
};

/**
 * Ensure user is professor
 */
const ensureProfessor = (user) => {
  if (!isProfessor(user)) {
    throw new ForbiddenError('Only professors can perform this action');
  }
};

/**
 * Ensure user is student
 */
const ensureStudent = (user) => {
  if (!isStudent(user)) {
    throw new ForbiddenError('Only students can perform this action');
  }
};

/**
 * Ensure user owns resource or is professor
 */
const ensureOwnerOrProfessor = (user, resourceUserId) => {
  if (!canModify(user, resourceUserId)) {
    throw new ForbiddenError('Not authorized to modify this resource');
  }
};

module.exports = {
  isProfessor,
  isStudent,
  isOwner,
  canModify,
  ensureProfessor,
  ensureStudent,
  ensureOwnerOrProfessor
};