const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const submissionController = require('../controllers/submissionController');
const { protect, professorOnly, studentOnly } = require('../middleware/authMiddleware');
const {
  createAssignmentValidation,
  updateAssignmentValidation
} = require('../validators/assignmentValidator');

/**
 * @swagger
 * tags:
 *   name: Assignments
 *   description: Assignment management endpoints
 */

/**
 * @swagger
 * /api/v1/assignments:
 *   post:
 *     summary: Create new assignment
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - classroom
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 200
 *                 example: "Math Homework 1"
 *               description:
 *                 type: string
 *                 maxLength: 5000
 *                 example: "Complete exercises 1-10 from chapter 3"
 *               instructions:
 *                 type: string
 *                 maxLength: 10000
 *                 example: "Show all your work and submit as PDF"
 *               classroom:
 *                 type: string
 *                 example: "507f1f77bcf86cd799439011"
 *               topic:
 *                 type: string
 *                 maxLength: 100
 *                 example: "Algebra"
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-12-31T23:59:59.000Z"
 *               points:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1000
 *                 example: 100
 *     responses:
 *       201:
 *         description: Assignment created successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not classroom owner
 */
router.post(
  '/',
  protect,
  professorOnly,
  createAssignmentValidation,
  assignmentController.createAssignment
);

/**
 * @swagger
 * /api/v1/assignments/{id}:
 *   get:
 *     summary: Get assignment by ID
 *     tags: [Assignments]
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
 *         description: Assignment retrieved successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not classroom owner
 *       404:
 *         description: Assignment not found
 */
router.get(
  '/:id',
  protect,
  professorOnly,
  assignmentController.getAssignment
);

/**
 * @swagger
 * /api/v1/assignments/{id}:
 *   put:
 *     summary: Update assignment
 *     tags: [Assignments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Assignment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 200
 *                 example: "Updated Math Homework"
 *               description:
 *                 type: string
 *                 maxLength: 5000
 *                 example: "Updated instructions"
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *                 example: "2024-12-31T23:59:59.000Z"
 *               points:
 *                 type: integer
 *                 minimum: 0
 *                 maximum: 1000
 *                 example: 50
 *     responses:
 *       200:
 *         description: Assignment updated successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not classroom owner
 *       404:
 *         description: Assignment not found
 */
router.put(
  '/:id',
  protect,
  professorOnly,
  updateAssignmentValidation,
  assignmentController.updateAssignment
);

/**
 * @swagger
 * /api/v1/assignments/{id}:
 *   delete:
 *     summary: Delete assignment
 *     tags: [Assignments]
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
 *         description: Assignment deleted successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not classroom owner
 *       404:
 *         description: Assignment not found
 */
router.delete(
  '/:id',
  protect,
  professorOnly,
  assignmentController.deleteAssignment
);

/**
 * @swagger
 * /api/v1/assignments/{id}/publish:
 *   patch:
 *     summary: Publish assignment
 *     tags: [Assignments]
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
 *         description: Assignment published successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not classroom owner
 *       404:
 *         description: Assignment not found
 */
router.patch(
  '/:id/publish',
  protect,
  professorOnly,
  assignmentController.publishAssignment
);

/**
 * @swagger
 * /api/v1/assignments/{id}/unpublish:
 *   patch:
 *     summary: Unpublish assignment
 *     tags: [Assignments]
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
 *         description: Assignment unpublished successfully
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Not classroom owner
 *       404:
 *         description: Assignment not found
 */
router.patch(
  '/:id/unpublish',
  protect,
  professorOnly,
  assignmentController.unpublishAssignment
);

/**
 * Professor submission routes for assignments
 */
router.get(
  '/:id/submissions',
  protect,
  professorOnly,
  submissionController.getAssignmentSubmissions
);

router.get(
  '/:id/submissions/stats',
  protect,
  professorOnly,
  submissionController.getSubmissionStats
);

router.get(
  '/:id/submissions/export',
  protect,
  professorOnly,
  submissionController.exportSubmissions
);

module.exports = router;