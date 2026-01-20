const submissionService = require('../services/submissionService');
const asyncHandler = require('../middleware/asyncHandler');
const { SuccessResponse } = require('../utils/responseFormatter');

/**
 * @swagger
 * /api/v1/submissions:
 *   post:
 *     summary: Create or get draft submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.createOrGetDraft = asyncHandler(async (req, res) => {
  const { assignmentId } = req.body;
  const submission = await submissionService.createOrGetDraft(
    assignmentId,
    req.user._id
  );

  new SuccessResponse('Submission retrieved', submission, 201).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}:
 *   put:
 *     summary: Update submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.updateSubmission = asyncHandler(async (req, res) => {
  const submission = await submissionService.updateSubmission(
    req.params.id,
    req.user._id,
    req.body
  );

  new SuccessResponse('Submission updated', submission).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/submit:
 *   post:
 *     summary: Submit submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.submitSubmission = asyncHandler(async (req, res) => {
  const submission = await submissionService.submitSubmission(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Submission submitted successfully', submission).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}:
 *   delete:
 *     summary: Delete submission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.deleteSubmission = asyncHandler(async (req, res) => {
  const result = await submissionService.deleteSubmission(
    req.params.id,
    req.user._id
  );

  new SuccessResponse(result.message, null).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}:
 *   get:
 *     summary: Get submission by ID
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.getSubmission = asyncHandler(async (req, res) => {
  const submission = await submissionService.getSubmissionById(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Submission retrieved', submission).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/my:
 *   get:
 *     summary: Get all my submissions
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.getMySubmissions = asyncHandler(async (req, res) => {
  const { classroomId, status, search } = req.query;

  const submissions = await submissionService.getStudentSubmissions(
    req.user._id,
    { classroomId, status, search }
  );

  new SuccessResponse('Submissions retrieved', submissions).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/resubmission/check:
 *   get:
 *     summary: Check resubmission eligibility
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.checkResubmission = asyncHandler(async (req, res) => {
  const eligibility = await submissionService.checkResubmissionEligibility(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Resubmission eligibility checked', eligibility).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/resubmit:
 *   post:
 *     summary: Request resubmission
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.requestResubmission = asyncHandler(async (req, res) => {
  const submission = await submissionService.requestResubmission(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Resubmission initiated', submission).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}/submissions:
 *   get:
 *     summary: Get all submissions for assignment (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.getAssignmentSubmissions = asyncHandler(async (req, res) => {
  const { status, isLate, search, sortBy, order } = req.query;

  const submissions = await submissionService.getAssignmentSubmissions(
    req.params.id,
    req.user._id,
    { status, isLate, search, sortBy, order }
  );

  new SuccessResponse('Submissions retrieved', submissions).send(res);
});

/**
 * @swagger
 * /api/v1/classrooms/{id}/submissions:
 *   get:
 *     summary: Get all submissions for classroom (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.getClassroomSubmissions = asyncHandler(async (req, res) => {
  const { status, assignmentId } = req.query;

  const submissions = await submissionService.getClassroomSubmissions(
    req.params.id,
    req.user._id,
    { status, assignmentId }
  );

  new SuccessResponse('Classroom submissions retrieved', submissions).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/grade:
 *   get:
 *     summary: Get submission for grading (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.getSubmissionForGrading = asyncHandler(async (req, res) => {
  const submission = await submissionService.getSubmissionForGrading(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Submission retrieved', submission).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/grade:
 *   post:
 *     summary: Grade submission (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.gradeSubmission = asyncHandler(async (req, res) => {
  const submission = await submissionService.gradeSubmission(
    req.params.id,
    req.user._id,
    req.body
  );

  new SuccessResponse('Submission graded successfully', submission).send(res);
});

/**
 * @swagger
 * /api/v1/submissions/{id}/return:
 *   post:
 *     summary: Return graded submission to student (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.returnSubmission = asyncHandler(async (req, res) => {
  const submission = await submissionService.returnSubmission(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Submission returned to student', submission).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}/submissions/stats:
 *   get:
 *     summary: Get submission statistics (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.getSubmissionStats = asyncHandler(async (req, res) => {
  const stats = await submissionService.getSubmissionStatistics(
    req.params.id,
    req.user._id
  );

  new SuccessResponse('Statistics retrieved', stats).send(res);
});

/**
 * @swagger
 * /api/v1/assignments/{id}/submissions/export:
 *   get:
 *     summary: Export submissions to CSV (Professor)
 *     tags: [Submissions]
 *     security:
 *       - bearerAuth: []
 */
exports.exportSubmissions = asyncHandler(async (req, res) => {
  const csvData = await submissionService.exportSubmissionsCSV(
    req.params.id,
    req.user._id
  );

  // Convert to CSV format
  const { Parser } = require('json2csv');
  const parser = new Parser();
  const csv = parser.parse(csvData);

  res.header('Content-Type', 'text/csv');
  res.attachment(`submissions-${req.params.id}.csv`);
  res.send(csv);
});
