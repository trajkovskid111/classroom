const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { protect, studentOnly } = require('../middleware/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Student Assignments
 *   description: Student assignment management endpoints
 */

/**
 * @swagger
 * /api/v1/students/assignments:
 *   get:
 *     summary: Get published assignments for student
 *     tags: [Student Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: topic
 *         schema:
 *           type: string
 *       - in: query
 *         name: classroomId
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [dueDate, -dueDate, createdAt, -createdAt]
 *     responses:
 *       200:
 *         description: List of published assignments
 */
router.get(
  '/assignments',
  protect,
  studentOnly,
  assignmentController.getStudentAssignments
);

/**
 * @swagger
 * /api/v1/students/assignments/upcoming:
 *   get:
 *     summary: Get upcoming assignments (Student)
 *     tags: [Student Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: days
 *         schema:
 *           type: number
 *           default: 7
 *     responses:
 *       200:
 *         description: List of upcoming assignments
 */
router.get(
  '/assignments/upcoming',
  protect,
  studentOnly,
  assignmentController.getUpcomingAssignments
);

/**
 * @swagger
 * /api/v1/students/assignments/overdue:
 *   get:
 *     summary: Get overdue assignments (Student)
 *     tags: [Student Assignments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of overdue assignments without submission
 */
router.get(
  '/assignments/overdue',
  protect,
  studentOnly,
  assignmentController.getOverdueAssignments
);

/**
 * @swagger
 * /api/v1/students/assignments/{id}:
 *   get:
 *     summary: Get assignment details (Student)
 *     tags: [Student Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Assignment details with submission status
 */
router.get(
  '/assignments/:id',
  protect,
  studentOnly,
  assignmentController.getStudentAssignment
);

module.exports = router;