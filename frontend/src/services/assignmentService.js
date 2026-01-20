import api from './api';

const assignmentService = {
  // Professor endpoints
  async createAssignment(assignmentData) {
    return await api.post('/assignments', assignmentData);
  },

  async getClassroomAssignments(classroomId, params = {}) {
    return await api.get(`/classrooms/${classroomId}/assignments`, { params });
  },

  async getAssignment(assignmentId) {
    return await api.get(`/assignments/${assignmentId}`);
  },

  async updateAssignment(assignmentId, assignmentData) {
    return await api.put(`/assignments/${assignmentId}`, assignmentData);
  },

  async deleteAssignment(assignmentId) {
    return await api.delete(`/assignments/${assignmentId}`);
  },

  async publishAssignment(assignmentId) {
    return await api.patch(`/assignments/${assignmentId}/publish`);
  },

  async unpublishAssignment(assignmentId) {
    return await api.patch(`/assignments/${assignmentId}/unpublish`);
  },

  async getTopics(classroomId) {
    return await api.get(`/classrooms/${classroomId}/topics`);
  },

  // Student endpoints
  async getStudentAssignments(params = {}) {
    return await api.get('/students/assignments', { params });
  },

  async getStudentAssignment(assignmentId) {
    return await api.get(`/students/assignments/${assignmentId}`);
  },

  async getUpcomingAssignments(days = 7) {
    return await api.get('/students/assignments/upcoming', {
      params: { days }
    });
  },

  async getOverdueAssignments() {
    return await api.get('/students/assignments/overdue');
  },

  async getClassroomAssignmentsStudent(classroomId, params = {}) {
    return await api.get(`/classrooms/${classroomId}/assignments/student`, { params });
  },

  async getTopicsStudent(classroomId) {
    return await api.get(`/classrooms/${classroomId}/topics/student`);
  }
};

export default assignmentService;