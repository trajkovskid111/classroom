const express = require('express');
const router = express.Router();
const classroomController = require('../controllers/classroomController');
const { protect, professorOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createClassroomRules,
  updateClassroomRules,
  updateSettingsRules,
  classroomIdParam
} = require('../validators/classroomValidator');

/**
 * @swagger
 * tags:
 *   name: Classrooms
 *   description: Classroom management endpoints
 */

/**
 * @swagger
 * /api/v1/classrooms:
 *   post:
 *     summary: Create new classroom (Professor only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *               section:
 *                 type: string
 *               subject:
 *                 type: string
 *               room:
 *                 type: string
 *               description:
 *                 type: string
 *               coverColor:
 *                 type: string
 *     responses:
 *       201:
 *         description: Classroom created successfully
 *       401:
 *         description: Not authenticated
 *       403:
 *         description: Not authorized (professor only)
 */
router.post(
  '/',
  protect,
  professorOnly,
  createClassroomRules,
  validate,
  classroomController.createClassroom
);

/**
 * @swagger
 * /api/v1/classrooms:
 *   get:
 *     summary: Get all classrooms for current user
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, archived]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of classrooms
 */
router.get('/', protect, classroomController.getClassrooms);

/**
 * @swagger
 * /api/v1/classrooms/{id}:
 *   get:
 *     summary: Get classroom by ID
 *     tags: [Classrooms]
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
 *         description: Classroom details
 *       404:
 *         description: Classroom not found
 */
router.get(
  '/:id',
  protect,
  classroomIdParam,
  validate,
  classroomController.getClassroom
);

/**
 * @swagger
 * /api/v1/classrooms/{id}:
 *   patch:
 *     summary: Update classroom (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Classroom updated
 */
router.patch(
  '/:id',
  protect,
  professorOnly,
  updateClassroomRules,
  validate,
  classroomController.updateClassroom
);

/**
 * @swagger
 * /api/v1/classrooms/{id}:
 *   delete:
 *     summary: Delete classroom (Owner only)
 *     tags: [Classrooms]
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
 *         description: Classroom deleted
 */
router.delete(
  '/:id',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.deleteClassroom
);

// Archive/Unarchive routes
router.post(
  '/:id/archive',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.archiveClassroom
);

router.post(
  '/:id/unarchive',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.unarchiveClassroom
);

// Invite code
router.post(
  '/:id/regenerate-code',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.regenerateInviteCode
);

// Student management
router.post(
  '/:id/students',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.addStudent
);

router.delete(
  '/:id/students/:studentId',
  protect,
  professorOnly,
  classroomController.removeStudent
);

router.get(
  '/:id/students',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.getStudents
);

// Settings
router.patch(
  '/:id/settings',
  protect,
  professorOnly,
  updateSettingsRules,
  validate,
  classroomController.updateSettings
);

// Stats
router.get(
  '/:id/stats',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.getStats
);

module.exports = router;