/**
 * Transform classroom for response
 */
const classroomResponse = (classroom) => {
  return {
    id: classroom._id,
    name: classroom.name,
    section: classroom.section,
    subject: classroom.subject,
    room: classroom.room,
    description: classroom.description,
    owner: classroom.owner,
    students: classroom.students,
    studentCount: classroom.studentCount,
    inviteCode: classroom.inviteCode,
    coverImage: classroom.coverImage,
    coverColor: classroom.coverColor,
    settings: classroom.settings,
    status: classroom.status,
    isArchived: classroom.isArchived,
    archivedAt: classroom.archivedAt,
    createdAt: classroom.createdAt,
    updatedAt: classroom.updatedAt
  };
};

/**
 * Transform classroom list
 */
const classroomListResponse = (classrooms) => {
  return classrooms.map(classroom => ({
    id: classroom._id,
    name: classroom.name,
    section: classroom.section,
    subject: classroom.subject,
    fullName: classroom.fullName,
    owner: {
      id: classroom.owner._id,
      fullName: classroom.owner.fullName,
      email: classroom.owner.email
    },
    studentCount: classroom.studentCount,
    coverColor: classroom.coverColor,
    status: classroom.status,
    createdAt: classroom.createdAt
  }));
};

/**
 * Transform classroom summary (minimal data)
 */
const classroomSummary = (classroom) => {
  return {
    id: classroom._id,
    name: classroom.name,
    section: classroom.section,
    fullName: classroom.fullName,
    coverColor: classroom.coverColor
  };
};

module.exports = {
  classroomResponse,
  classroomListResponse,
  classroomSummary
};