const express = require('express');
const router = express.Router();
const classroomController = require('../controllers/classroomController');
const assignmentController = require('../controllers/assignmentController');
const submissionController = require('../controllers/submissionController');
const { protect, professorOnly, studentOnly } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const {
  createClassroomRules,
  updateClassroomRules,
  updateSettingsRules,
  joinClassroomRules,
  classroomIdParam
} = require('../validators/classroomValidator');
const { classroomIdParam: assignmentClassroomIdParam } = require('../validators/assignmentValidator');

/**
 * @swagger
 * tags:
 *   name: Classrooms
 *   description: Classroom management endpoints
 */

/**
 * @swagger
 * /api/v1/classrooms/join:
 *   post:
 *     summary: Join classroom by invite code (Student)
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
 *               - inviteCode
 *             properties:
 *               inviteCode:
 *                 type: string
 *                 example: ABC123
 *     responses:
 *       200:
 *         description: Successfully joined classroom
 *       400:
 *         description: Invalid invite code or already enrolled
 *       401:
 *         description: Unauthorized
 */
router.post(
  '/join',
  protect,
  studentOnly,
  joinClassroomRules,
  validate,
  classroomController.joinClassroom
);

/**
 * @swagger
 * /api/v1/classrooms/enrolled:
 *   get:
 *     summary: Get all enrolled classrooms (Student)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by name, section, or subject
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, archived]
 *         description: Filter by classroom status
 *     responses:
 *       200:
 *         description: List of enrolled classrooms
 */
router.get(
  '/enrolled',
  protect,
  studentOnly,
  classroomController.getEnrolledClassrooms
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/leave:
 *   post:
 *     summary: Leave a classroom (Student)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Successfully left classroom
 *       404:
 *         description: Classroom not found
 *       400:
 *         description: Not enrolled in classroom
 */
router.post(
  '/:id/leave',
  protect,
  studentOnly,
  classroomIdParam,
  validate,
  classroomController.leaveClassroom
);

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

/**
 * @swagger
 * /api/v1/classrooms/{id}/archive:
 *   post:
 *     summary: Archive classroom (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Classroom archived successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom not found
 */
router.post(
  '/:id/archive',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.archiveClassroom
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/unarchive:
 *   post:
 *     summary: Unarchive classroom (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Classroom unarchived successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom not found
 */
router.post(
  '/:id/unarchive',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.unarchiveClassroom
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/regenerate-code:
 *   post:
 *     summary: Regenerate invite code (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Invite code regenerated successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom not found
 */
router.post(
  '/:id/regenerate-code',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.regenerateInviteCode
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/students:
 *   post:
 *     summary: Add student to classroom (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "student@example.com"
 *     responses:
 *       200:
 *         description: Student added successfully
 *       400:
 *         description: Invalid email or student already enrolled
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom or student not found
 */
router.post(
  '/:id/students',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.addStudent
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/students/{studentId}:
 *   delete:
 *     summary: Remove student from classroom (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Student ID
 *     responses:
 *       200:
 *         description: Student removed successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom or student not found
 */
router.delete(
  '/:id/students/:studentId',
  protect,
  professorOnly,
  classroomController.removeStudent
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/students:
 *   get:
 *     summary: Get all students in classroom (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: List of students
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom not found
 */
router.get(
  '/:id/students',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.getStudents
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/settings:
 *   patch:
 *     summary: Update classroom settings (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               allowStudentInvite:
 *                 type: boolean
 *               allowStudentLeave:
 *                 type: boolean
 *               maxStudents:
 *                 type: integer
 *               settings:
 *                 type: object
 *     responses:
 *       200:
 *         description: Settings updated successfully
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom not found
 */
router.patch(
  '/:id/settings',
  protect,
  professorOnly,
  updateSettingsRules,
  validate,
  classroomController.updateSettings
);

/**
 * @swagger
 * /api/v1/classrooms/{id}/stats:
 *   get:
 *     summary: Get classroom statistics (Owner only)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Classroom ID
 *     responses:
 *       200:
 *         description: Classroom statistics
 *       403:
 *         description: Not authorized
 *       404:
 *         description: Classroom not found
 */
router.get(
  '/:id/stats',
  protect,
  professorOnly,
  classroomIdParam,
  validate,
  classroomController.getStats
);

/**
 * @swagger
 * /api/v1/classrooms/{classroomId}/assignments:
 *   get:
 *     summary: Get all assignments for a classroom (Professor)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [draft, published, closed]
 *       - in: query
 *         name: topic
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of assignments
 */
router.get(
  '/:classroomId/assignments',
  protect,
  professorOnly,
  assignmentClassroomIdParam,
  validate,
  assignmentController.getClassroomAssignments
);

/**
 * @swagger
 * /api/v1/classrooms/{classroomId}/topics:
 *   get:
 *     summary: Get all topics for a classroom (Professor)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of topics
 */
router.get(
  '/:classroomId/topics',
  protect,
  professorOnly,
  assignmentClassroomIdParam,
  validate,
  assignmentController.getTopics
);

/**
 * @swagger
 * /api/v1/classrooms/{classroomId}/assignments/student:
 *   get:
 *     summary: Get classroom assignments (Student)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *       - in: query
 *         name: topic
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of classroom assignments
 */
router.get(
  '/:classroomId/assignments/student',
  protect,
  studentOnly,
  assignmentClassroomIdParam,
  validate,
  assignmentController.getClassroomAssignmentsStudent
);

/**
 * @swagger
 * /api/v1/classrooms/{classroomId}/topics/student:
 *   get:
 *     summary: Get topics for classroom (Student)
 *     tags: [Classrooms]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: classroomId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of topics
 */
router.get(
  '/:classroomId/topics/student',
  protect,
  studentOnly,
  assignmentClassroomIdParam,
  validate,
  assignmentController.getTopicsStudent
);

/**
 * Professor submission routes for classrooms
 */
router.get(
  '/:id/submissions',
  protect,
  professorOnly,
  submissionController.getClassroomSubmissions
);

module.exports = router;