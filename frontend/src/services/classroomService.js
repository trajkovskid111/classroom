import api from './api';

const classroomService = {
  // Professor endpoints
  async createClassroom(classroomData) {
    return await api.post('/classrooms', classroomData);
  },

  async getOwnedClassrooms(params = {}) {
    return await api.get('/classrooms', { params });
  },

  async updateClassroom(classroomId, classroomData) {
    return await api.put(`/classrooms/${classroomId}`, classroomData);
  },

  async deleteClassroom(classroomId) {
    return await api.delete(`/classrooms/${classroomId}`);
  },

  async regenerateInviteCode(classroomId) {
    return await api.post(`/classrooms/${classroomId}/regenerate-code`);
  },

  async archiveClassroom(classroomId) {
    return await api.post(`/classrooms/${classroomId}/archive`);
  },

  async unarchiveClassroom(classroomId) {
    return await api.post(`/classrooms/${classroomId}/unarchive`);
  },

  async getStudents(classroomId) {
    return await api.get(`/classrooms/${classroomId}/students`);
  },

  async removeStudent(classroomId, studentId) {
    return await api.delete(`/classrooms/${classroomId}/students/${studentId}`);
  },

  // Student endpoints
  async joinClassroom(inviteCode) {
    return await api.post('/classrooms/join', { inviteCode });
  },

  async getEnrolledClassrooms(params = {}) {
    return await api.get('/classrooms/enrolled', { params });
  },

  async leaveClassroom(classroomId) {
    return await api.post(`/classrooms/${classroomId}/leave`);
  },

  // Shared endpoints
  async getClassroom(classroomId) {
    return await api.get(`/classrooms/${classroomId}`);
  }
};

export default classroomService;