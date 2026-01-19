import api from './api';

const assignmentService = {
  // Professor endpoints
  async createAssignment(assignmentData) {
    const response = await api.post('/assignments', assignmentData);
    return response;
  },

  async getClassroomAssignments(classroomId, params = {}) {
    const response = await api.get(`/classrooms/${classroomId}/assignments`, { params });
    return response;
  },

  async getAssignment(assignmentId) {
    const response = await api.get(`/assignments/${assignmentId}`);
    return response;
  },

  async updateAssignment(assignmentId, assignmentData) {
    const response = await api.put(`/assignments/${assignmentId}`, assignmentData);
    return response;
  },

  async deleteAssignment(assignmentId) {
    const response = await api.delete(`/assignments/${assignmentId}`);
    return response;
  },

  async publishAssignment(assignmentId) {
    const response = await api.patch(`/assignments/${assignmentId}/publish`);
    return response;
  },

  async unpublishAssignment(assignmentId) {
    const response = await api.patch(`/assignments/${assignmentId}/unpublish`);
    return response;
  },

  async getTopics(classroomId) {
    const response = await api.get(`/classrooms/${classroomId}/topics`);
    return response;
  },

  // Student endpoints
  async getStudentAssignments(params = {}) {
    const response = await api.get('/students/assignments', { params });
    return response;
  },

  async getStudentAssignment(assignmentId) {
    const response = await api.get(`/students/assignments/${assignmentId}`);
    return response;
  },

  async getUpcomingAssignments(days = 7) {
    const response = await api.get('/students/assignments/upcoming', {
      params: { days }
    });
    return response;
  },

  async getOverdueAssignments() {
    const response = await api.get('/students/assignments/overdue');
    return response;
  },

  async getClassroomAssignmentsStudent(classroomId, params = {}) {
    const response = await api.get(`/classrooms/${classroomId}/assignments/student`, { params });
    return response;
  },

  async getTopicsStudent(classroomId) {
    const response = await api.get(`/classrooms/${classroomId}/topics/student`);
    return response;
  }
};

export default assignmentService;