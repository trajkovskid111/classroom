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

    const data = await api.post('/files/upload', formData, {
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

    return data;
  }

  /**
   * Get file details
   */
  async getFile(fileId) {
    return await api.get(`/files/${fileId}`);
  }

  /**
   * Download file
   */
  async downloadFile(fileId, filename) {
    const data = await api.get(`/files/${fileId}/download`, {
      responseType: 'blob',
    });

    // Create blob link to download
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Delete file
   */
  async deleteFile(fileId) {
    return await api.delete(`/files/${fileId}`);
  }

  /**
   * Get assignment files
   */
  async getAssignmentFiles(assignmentId) {
    return await api.get(`/files/assignments/${assignmentId}/files`);
  }

  /**
   * Get submission files
   */
  async getSubmissionFiles(submissionId) {
    return await api.get(`/files/submissions/${submissionId}/files`);
  }
}

export default new FileService();