import api from './api';

class FileService {
  /**
   * Upload file with progress tracking
   */
  async uploadFile(file, contextType, contextId, assignmentId, onProgress) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('contextType', contextType);
    formData.append('contextId', contextId);
    if (assignmentId) {
      formData.append('assignmentId', assignmentId);
    }

    try {
      const response = await api.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          if (onProgress) {
            onProgress(percentCompleted);
          }
        },
      });

      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get file details
   */
  async getFile(fileId) {
    try {
      const response = await api.get(`/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Download file
   */
  async downloadFile(fileId, filename) {
    try {
      const response = await api.get(`/files/${fileId}/download`, {
        responseType: 'blob',
      });

      // Create blob link to download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Delete file
   */
  async deleteFile(fileId) {
    try {
      const response = await api.delete(`/files/${fileId}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get assignment files
   */
  async getAssignmentFiles(assignmentId) {
    try {
      const response = await api.get(`/files/assignments/${assignmentId}/files`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }

  /**
   * Get submission files
   */
  async getSubmissionFiles(submissionId) {
    try {
      const response = await api.get(`/files/submissions/${submissionId}/files`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
}

export default new FileService();