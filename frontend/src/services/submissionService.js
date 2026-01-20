import api from './api';

class SubmissionService {
  /**
   * Student operations
   */
  async createOrGetDraft(assignmentId) {
    return await api.post('/submissions', { assignmentId });
  }

  async updateSubmission(submissionId, data) {
    return await api.put(`/submissions/${submissionId}`, data);
  }

  async submitSubmission(submissionId) {
    return await api.post(`/submissions/${submissionId}/submit`);
  }

  async deleteSubmission(submissionId) {
    return await api.delete(`/submissions/${submissionId}`);
  }

  async getSubmission(submissionId) {
    return await api.get(`/submissions/${submissionId}`);
  }

  async getMySubmissions(filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return await api.get(`/submissions/my?${params}`);
  }

  async checkResubmission(submissionId) {
    return await api.get(`/submissions/${submissionId}/resubmission/check`);
  }

  async requestResubmission(submissionId) {
    return await api.post(`/submissions/${submissionId}/resubmit`);
  }

  /**
   * Professor operations
   */
  async getAssignmentSubmissions(assignmentId, filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return await api.get(`/assignments/${assignmentId}/submissions?${params}`);
  }

  async getClassroomSubmissions(classroomId, filters = {}) {
    const params = new URLSearchParams(filters).toString();
    return await api.get(`/classrooms/${classroomId}/submissions?${params}`);
  }

  async getSubmissionForGrading(submissionId) {
    return await api.get(`/submissions/${submissionId}/grade`);
  }

  async gradeSubmission(submissionId, gradeData) {
    return await api.post(`/submissions/${submissionId}/grade`, gradeData);
  }

  async returnSubmission(submissionId) {
    return await api.post(`/submissions/${submissionId}/return`);
  }

  async getSubmissionStats(assignmentId) {
    return await api.get(`/assignments/${assignmentId}/submissions/stats`);
  }

  async exportSubmissions(assignmentId) {
    const data = await api.get(`/assignments/${assignmentId}/submissions/export`, {
      responseType: 'blob'
    });

    // Download CSV
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `submissions-${assignmentId}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
}

export default new SubmissionService();
