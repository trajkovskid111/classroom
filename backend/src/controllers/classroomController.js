const classroomService = require('../services/classroomService');
const asyncHandler = require('../middleware/asyncHandler');
const { classroomResponse, classroomListResponse } = require('../utils/classroomDTO');

/**
 * @desc    Create new classroom
 * @route   POST /api/v1/classrooms
 * @access  Private/Professor
 */
exports.createClassroom = asyncHandler(async (req, res) => {
  const classroom = await classroomService.createClassroom(req.user._id, req.body);

  res.status(201).json({
    success: true,
    data: classroomResponse(classroom)
  });
});

/**
 * @desc    Get all classrooms for current user
 * @route   GET /api/v1/classrooms
 * @access  Private
 */
exports.getClassrooms = asyncHandler(async (req, res) => {
  const { status, search } = req.query;

  const classrooms = await classroomService.getClassroomsForUser(
    req.user._id,
    req.user.role,
    { status, search }
  );

  res.json({
    success: true,
    count: classrooms.length,
    data: classroomListResponse(classrooms)
  });
});

/**
 * @desc    Get single classroom
 * @route   GET /api/v1/classrooms/:id
 * @access  Private
 */
exports.getClassroom = asyncHandler(async (req, res) => {
  const classroom = await classroomService.getClassroomById(
    req.params.id,
    req.user._id,
    req.user.role
  );

  res.json({
    success: true,
    data: classroomResponse(classroom)
  });
});

/**
 * @desc    Update classroom
 * @route   PATCH /api/v1/classrooms/:id
 * @access  Private/Professor (Owner only)
 */
exports.updateClassroom = asyncHandler(async (req, res) => {
  const classroom = await classroomService.updateClassroom(
    req.params.id,
    req.user._id,
    req.body
  );

  res.json({
    success: true,
    data: classroomResponse(classroom)
  });
});

/**
 * @desc    Delete classroom
 * @route   DELETE /api/v1/classrooms/:id
 * @access  Private/Professor (Owner only)
 */
exports.deleteClassroom = asyncHandler(async (req, res) => {
  const result = await classroomService.deleteClassroom(req.params.id, req.user._id);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Archive classroom
 * @route   POST /api/v1/classrooms/:id/archive
 * @access  Private/Professor (Owner only)
 */
exports.archiveClassroom = asyncHandler(async (req, res) => {
  const classroom = await classroomService.archiveClassroom(req.params.id, req.user._id);

  res.json({
    success: true,
    data: classroomResponse(classroom)
  });
});

/**
 * @desc    Unarchive classroom
 * @route   POST /api/v1/classrooms/:id/unarchive
 * @access  Private/Professor (Owner only)
 */
exports.unarchiveClassroom = asyncHandler(async (req, res) => {
  const classroom = await classroomService.unarchiveClassroom(req.params.id, req.user._id);

  res.json({
    success: true,
    data: classroomResponse(classroom)
  });
});

/**
 * @desc    Regenerate invite code
 * @route   POST /api/v1/classrooms/:id/regenerate-code
 * @access  Private/Professor (Owner only)
 */
exports.regenerateInviteCode = asyncHandler(async (req, res) => {
  const result = await classroomService.regenerateInviteCode(req.params.id, req.user._id);

  res.json({
    success: true,
    data: result
  });
});

/**
 * @desc    Add student to classroom
 * @route   POST /api/v1/classrooms/:id/students
 * @access  Private/Professor (Owner only)
 */
exports.addStudent = asyncHandler(async (req, res) => {
  const classroom = await classroomService.addStudent(
    req.params.id,
    req.body.email,
    req.user._id
  );

  res.json({
    success: true,
    data: {
      students: classroom.students
    }
  });
});

/**
 * @desc    Remove student from classroom
 * @route   DELETE /api/v1/classrooms/:id/students/:studentId
 * @access  Private/Professor (Owner only)
 */
exports.removeStudent = asyncHandler(async (req, res) => {
  const classroom = await classroomService.removeStudent(
    req.params.id,
    req.params.studentId,
    req.user._id
  );

  res.json({
    success: true,
    data: {
      students: classroom.students
    }
  });
});

/**
 * @desc    Get classroom students
 * @route   GET /api/v1/classrooms/:id/students
 * @access  Private/Professor (Owner only)
 */
exports.getStudents = asyncHandler(async (req, res) => {
  const students = await classroomService.getClassroomStudents(req.params.id, req.user._id);

  res.json({
    success: true,
    count: students.length,
    data: students
  });
});

/**
 * @desc    Update classroom settings
 * @route   PATCH /api/v1/classrooms/:id/settings
 * @access  Private/Professor (Owner only)
 */
exports.updateSettings = asyncHandler(async (req, res) => {
  const settings = await classroomService.updateSettings(
    req.params.id,
    req.user._id,
    req.body
  );

  res.json({
    success: true,
    data: settings
  });
});

/**
 * @desc    Get classroom statistics
 * @route   GET /api/v1/classrooms/:id/stats
 * @access  Private/Professor (Owner only)
 */
exports.getStats = asyncHandler(async (req, res) => {
  const stats = await classroomService.getClassroomStats(req.params.id, req.user._id);

  res.json({
    success: true,
    data: stats
  });
});

/**
 * @desc    Join classroom by invite code (Student)
 * @route   POST /api/v1/classrooms/join
 * @access  Private/Student
 */
exports.joinClassroom = asyncHandler(async (req, res) => {
  const { inviteCode } = req.body;
  const studentId = req.user._id;

  const classroom = await classroomService.joinClassroom(inviteCode, studentId);

  res.status(200).json({
    success: true,
    message: 'Successfully joined classroom',
    data: classroom
  });
});

/**
 * @desc    Leave a classroom (Student)
 * @route   POST /api/v1/classrooms/:id/leave
 * @access  Private/Student
 */
exports.leaveClassroom = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const studentId = req.user._id;

  const result = await classroomService.leaveClassroom(id, studentId);

  res.status(200).json({
    success: true,
    message: result.message
  });
});

/**
 * @desc    Get all enrolled classrooms (Student)
 * @route   GET /api/v1/classrooms/enrolled
 * @access  Private/Student
 */
exports.getEnrolledClassrooms = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { search, status = 'active' } = req.query;

  const classrooms = await classroomService.getClassroomsForUser(
    studentId,
    'student',
    { search, status }
  );

  res.status(200).json({
    success: true,
    message: 'Enrolled classrooms retrieved successfully',
    count: classrooms.length,
    data: classrooms
  });
});