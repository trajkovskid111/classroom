import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Save, Send, AlertCircle } from 'lucide-react';
import submissionService from '../../services/submissionService';
import fileService from '../../services/fileService';
import FileUploader from '../common/FileUploader';
import FileList from '../common/FileList';
import ConfirmDialog from '../common/ConfirmDialog';

const SubmissionForm = ({ assignmentId, assignment }) => {
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  const loadSubmission = useCallback(async () => {
    try {
      setLoading(true);
      const response = await submissionService.createOrGetDraft(assignmentId);
      setSubmission(response.data);
      setContent(response.data.content || '');
      
      // Load submission files
      if (response.data._id) {
        await loadFiles(response.data._id);
      }
    } catch (err) {
      setError(err.message || 'Failed to load submission');
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  const loadFiles = useCallback(async (submissionId) => {
    try {
      const filesResponse = await fileService.getSubmissionFiles(submissionId);
      setFiles(filesResponse.data);
    } catch (err) {
      console.error('Failed to load files:', err);
    }
  }, []);

  useEffect(() => {
    loadSubmission();
  }, [loadSubmission]);

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      await submissionService.updateSubmission(submission._id, { content });
      // Success feedback could be added here
    } catch (err) {
      setError(err.message || 'Failed to save submission');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && files.length === 0) {
      setError('Please add content or upload files before submitting');
      return;
    }

    setShowSubmitConfirm(true);
  };

  const confirmSubmit = async () => {

    try {
      setSubmitting(true);
      setError(null);
      
      // Save content first if there are unsaved changes
      if (content !== submission.content) {
        await submissionService.updateSubmission(submission._id, { content });
      }
      
      // Then submit
      await submissionService.submitSubmission(submission._id);
      navigate(`/student/assignments/${assignmentId}`);
    } catch (err) {
      setError(err.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUploadComplete = () => {
    if (submission?._id) {
      loadFiles(submission._id);
    }
  };

  const handleFileDeleted = (fileId) => {
    setFiles((prev) => prev.filter((f) => f._id !== fileId));
  };

  const isLate = assignment?.dueDate && new Date() > new Date(assignment.dueDate);
  const canEdit = submission?.status === 'draft';

  if (loading) {
    return <div className="text-center py-8">Loading submission...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Status Bar */}
      <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-900">Status: {submission?.status}</h3>
            {isLate && <p className="text-sm text-red-600">This assignment is past due</p>}
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      {/* Content Editor */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Submission <span className="text-red-500">*</span>
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          disabled={!canEdit}
          rows={10}
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
          placeholder="Enter your submission here..."
        />
        <p className="mt-1 text-sm text-gray-500">
          {content.length}/5000 characters
        </p>
      </div>

      {/* Uploaded Files */}
      {files.length > 0 && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Uploaded Files
          </label>
          <FileList
            files={files}
            canDelete={canEdit}
            onFileDeleted={handleFileDeleted}
          />
        </div>
      )}

      {/* File Upload */}
      {canEdit && submission?._id && (
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload Files (Optional)
          </label>
          <FileUploader
            contextType="submission"
            contextId={submission._id}
            assignmentId={assignmentId}
            onUploadComplete={handleUploadComplete}
            maxFiles={5}
            maxSizeMB={10}
          />
          <p className="mt-2 text-sm text-gray-500">
            You can upload up to 5 files (max 10MB each). Supported formats: PDF, DOC, DOCX, TXT, images.
          </p>
        </div>
      )}

      {/* Action Buttons */}
      {canEdit && (
        <div className="flex justify-end gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting || (!content.trim() && files.length === 0)}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      )}

      {/* Submit Confirmation Dialog */}
      {showSubmitConfirm && (
        <ConfirmDialog
          title="Submit Assignment"
          message="Are you sure you want to submit? You won't be able to edit after submission."
          confirmText="Submit"
          cancelText="Cancel"
          confirmVariant="primary"
          onConfirm={confirmSubmit}
          onCancel={() => setShowSubmitConfirm(false)}
          loading={submitting}
        />
      )}
    </div>
  );
};

export default SubmissionForm;
