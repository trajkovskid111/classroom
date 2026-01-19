const asyncHandler = require('../middleware/asyncHandler');
const assignmentService = require('../services/assignmentService');
const AssignmentDTO = require('../utils/assignmentDTO');
const { SuccessResponse } = require('../utils/responseFormatter');

/**
 * @swagger
 * /api/v1/assignments:
 *   post:
 *     summary: Create new assignment (Professor)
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
 *               description:
 *                 type: string
 *               instructions:
 *                 type: string
 *               classroom:
 *                 type: string
 *               topic:
 *                 type: string
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *               points:
 *                 type: number
 *     responses:
 *       201:
 *         description: Assignment created successfully
 */
exports.createAssignment = asyncHandler(async (req, res) => {
  const professorId = req.user._id;
  const assignment = await assignmentService.createAssignment(professorId, req.body);

  new SuccessResponse(
    'Assignment created successfully',
    AssignmentDTO.toProfessorView(assignment),
    201
  ).send(res);
});

/**
 * @swagger
 * /api/v1/classrooms/{classroomId}/assignments:
 *   get:
 *     summary: Get all assignments for a classroom (Professor)
 *     tags: [Assignments]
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
exports.getClassroomAssignments = asyncHandler(async (req, res) => {
  const { classroomId } = req.params;
  const professorId = req.user._id;
  const filters = {
    status: req.query.status,
    topic: req.query.topic,
    sortBy: req.query.sortBy
  };

  const assignments = await assignmentService.getClassroomAssignments(
    classroomId,
    professorId,
    filters
  );

  new SuccessResponse(
    'Assignments retrieved successfully',
    AssignmentDTO.formatList(assignments, 'professor'),
    200
  ).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}:
 *   get:
 *     summary: Get assignment details (Professor)
 *     tags: [Assignments]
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
 *         description: Assignment details
 */
exports.getAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const professorId = req.user._id;

  const assignment = await assignmentService.getAssignment(id, professorId);

  new SuccessResponse(
    'Assignment retrieved successfully',
    AssignmentDTO.toProfessorView(assignment),
    200
  ).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}:
 *   put:
 *     summary: Update assignment (Professor)
 *     tags: [Assignments]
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
 *         description: Assignment updated successfully
 */
exports.updateAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const professorId = req.user._id;

  const assignment = await assignmentService.updateAssignment(id, professorId, req.body);

  new SuccessResponse(
    'Assignment updated successfully',
    AssignmentDTO.toProfessorView(assignment),
    200
  ).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}:
 *   delete:
 *     summary: Delete assignment (Professor)
 *     tags: [Assignments]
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
 *         description: Assignment deleted successfully
 */
exports.deleteAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const professorId = req.user._id;

  const result = await assignmentService.deleteAssignment(id, professorId);

  new SuccessResponse(result.message, null, 200).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}/publish:
 *   patch:
 *     summary: Publish assignment (Professor)
 *     tags: [Assignments]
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
 *         description: Assignment published successfully
 */
exports.publishAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const professorId = req.user._id;

  const assignment = await assignmentService.publishAssignment(id, professorId);

  new SuccessResponse(
    'Assignment published successfully',
    AssignmentDTO.toProfessorView(assignment),
    200
  ).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}/unpublish:
 *   patch:
 *     summary: Unpublish assignment (Professor)
 *     tags: [Assignments]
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
 *         description: Assignment unpublished successfully
 */
exports.unpublishAssignment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const professorId = req.user._id;

  const assignment = await assignmentService.unpublishAssignment(id, professorId);

  new SuccessResponse(
    'Assignment unpublished successfully',
    AssignmentDTO.toProfessorView(assignment),
    200
  ).send(res);
});

/**
 * @swagger
 * /api/v1/classrooms/{classroomId}/topics:
 *   get:
 *     summary: Get all topics for a classroom (Professor)
 *     tags: [Assignments]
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
exports.getTopics = asyncHandler(async (req, res) => {
  const { classroomId } = req.params;
  const professorId = req.user._id;

  const topics = await assignmentService.getTopics(classroomId, professorId);

  new SuccessResponse('Topics retrieved successfully', topics, 200).send(res);
});