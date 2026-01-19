import api from './api';

const classroomService = {
  // Professor endpoints
  async createClassroom(classroomData) {
    const response = await api.post('/classrooms', classroomData);
    return response;
  },

  async getOwnedClassrooms(params = {}) {
    const response = await api.get('/classrooms', { params });
    return response;
  },

  async updateClassroom(classroomId, classroomData) {
    const response = await api.put(`/classrooms/${classroomId}`, classroomData);
    return response;
  },

  async deleteClassroom(classroomId) {
    const response = await api.delete(`/classrooms/${classroomId}`);
    return response;
  },

  async regenerateInviteCode(classroomId) {
    const response = await api.post(`/classrooms/${classroomId}/regenerate-code`);
    return response;
  },

  async archiveClassroom(classroomId) {
    const response = await api.post(`/classrooms/${classroomId}/archive`);
    return response;
  },

  async unarchiveClassroom(classroomId) {
    const response = await api.post(`/classrooms/${classroomId}/unarchive`);
    return response;
  },

  async getStudents(classroomId) {
    const response = await api.get(`/classrooms/${classroomId}/students`);
    return response;
  },

  async removeStudent(classroomId, studentId) {
    const response = await api.delete(`/classrooms/${classroomId}/students/${studentId}`);
    return response;
  },

  // Student endpoints
  async joinClassroom(inviteCode) {
    const response = await api.post('/classrooms/join', { inviteCode });
    return response;
  },

  async getEnrolledClassrooms(params = {}) {
    const response = await api.get('/classrooms/enrolled', { params });
    return response;
  },

  async leaveClassroom(classroomId) {
    const response = await api.post(`/classrooms/${classroomId}/leave`);
    return response;
  },

  // Shared endpoints
  async getClassroom(classroomId) {
    const response = await api.get(`/classrooms/${classroomId}`);
    return response;
  }
};

export default classroomService;