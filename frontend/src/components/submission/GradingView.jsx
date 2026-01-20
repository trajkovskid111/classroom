import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Save, AlertCircle, User, CheckCircle } from 'lucide-react';
import submissionService from '../../services/submissionService';
import fileService from '../../services/fileService';
import FileList from '../common/FileList';
import ConfirmDialog from '../common/ConfirmDialog';

const GradingView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [files, setFiles] = useState([]);
  const [gradeData, setGradeData] = useState({
    score: '',
    feedback: '',
    privateComments: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showGradeConfirm, setShowGradeConfirm] = useState(false);
  const [showReturnConfirm, setShowReturnConfirm] = useState(false);

  const loadFiles = useCallback(async () => {
    try {
      const filesResponse = await fileService.getSubmissionFiles(id);
      setFiles(filesResponse.data || []);
    } catch (err) {
      console.error('Failed to load files:', err);
      setFiles([]);
    }
  }, [id]);

  const loadSubmission = useCallback(async () => {
    try {
      setLoading(true);
      const response = await submissionService.getSubmissionForGrading(id);
      setSubmission(response.data);

      // Load submission files
      await loadFiles();

      // Pre-fill if already graded
      if (response.data.grade.score !== null) {
        setGradeData({
          score: response.data.grade.score,
          feedback: response.data.feedback || '',
          privateComments: response.data.privateComments || ''
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load submission');
    } finally {
      setLoading(false);
    }
  }, [id, loadFiles]);

  useEffect(() => {
    loadSubmission();
  }, [loadSubmission]);

  const handleGrade = () => {
    setShowGradeConfirm(true);
  };

  const confirmGrade = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      // Calculate percentage if score is provided
      const gradePayload = {
        ...gradeData,
        score: Number(gradeData.score)
      };
      
      if (gradePayload.score && submission?.assignment.points) {
        gradePayload.percentage = parseFloat(calculatePercentage());
        gradePayload.maxScore = submission.assignment.points;
      }
      
      await submissionService.gradeSubmission(id, gradePayload);
      setSuccess('Grade saved successfully! You can now return it to the student.');
      
      // Reload submission to get updated status
      await loadSubmission();
    } catch (err) {
      setError(err.message || 'Failed to save grade');
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = () => {
    setShowReturnConfirm(true);
  };

  const confirmReturn = async () => {
    try {
      setError(null);
      setSuccess(null);
      await submissionService.returnSubmission(id);
      setSuccess('Submission returned to student successfully!');
      
      // Navigate back after a short delay
      setTimeout(() => {
        navigate(-1);
      }, 1500);
    } catch (err) {
      setError(err.message || 'Failed to return submission');
    }
  };

  const calculatePercentage = () => {
    if (gradeData.score && submission?.assignment.points) {
      return ((gradeData.score / submission.assignment.points) * 100).toFixed(2);
    }
    return '0';
  };

  if (loading) {
    return <div className="text-center py-8">Loading submission...</div>;
  }

  if (!submission) {
    return <div className="text-center py-8">Submission not found</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6 p-6 bg-white border border-gray-200 rounded-lg">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {submission.assignment.title}
            </h2>
            <div className="flex items-center gap-2 text-gray-600">
              <User className="h-4 w-4" />
              <span>{submission.student.firstName} {submission.student.lastName}</span>
              <span className="text-gray-400">•</span>
              <span>{submission.student.email}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-600">
              Submitted: {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'Not submitted'}
            </div>
            {submission.isLate && (
              <span className="inline-block mt-1 px-2 py-1 bg-red-100 text-red-800 rounded text-xs">
                Late Submission
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-green-800 flex items-center gap-2">
          <CheckCircle className="h-5 w-5" />
          <span>{success}</span>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800 flex items-center gap-2">
          <AlertCircle className="h-5 w-5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Submission */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Student Submission</h3>
          <div className="prose max-w-none mb-4">
            <p className="whitespace-pre-wrap">{submission.content || 'No content submitted'}</p>
          </div>
          
          {/* Submission Files */}
          {files && files.length > 0 && (
            <div className="mt-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Attached Files</h4>
              <FileList files={files} canDelete={false} />
            </div>
          )}
        </div>

        {/* Grading Panel */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold mb-4">Grading</h3>
          
          <div className="space-y-4">
            {/* Score */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Score (out of {submission.assignment.points})
              </label>
              <input
                type="number"
                value={gradeData.score}
                onChange={(e) => setGradeData({ ...gradeData, score: e.target.value })}
                min="0"
                max={submission.assignment.points}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {gradeData.score && (
                <p className="text-sm text-gray-600 mt-1">
                  Percentage: {calculatePercentage()}%
                </p>
              )}
            </div>

            {/* Feedback */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Feedback (visible to student)
              </label>
              <textarea
                value={gradeData.feedback}
                onChange={(e) => setGradeData({ ...gradeData, feedback: e.target.value })}
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter feedback for the student..."
              />
            </div>

            {/* Private Comments */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Private Comments (only visible to you)
              </label>
              <textarea
                value={gradeData.privateComments}
                onChange={(e) => setGradeData({ ...gradeData, privateComments: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Private notes..."
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleGrade}
                disabled={saving || !gradeData.score}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : submission.status === 'graded' ? 'Update Grade' : 'Save Grade'}
              </button>
              {(submission.status === 'graded' || submission.status === 'returned') && (
                <button
                  onClick={handleReturn}
                  disabled={submission.status === 'returned'}
                  className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submission.status === 'returned' ? 'Returned' : 'Return to Student'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Grade Confirmation Dialog */}
      {showGradeConfirm && (
        <ConfirmDialog
          title={submission.status === 'graded' ? 'Update Grade' : 'Save Grade'}
          message={`Are you sure you want to ${submission.status === 'graded' ? 'update' : 'save'} this grade? The student will be able to see it once you return the submission.`}
          confirmText={submission.status === 'graded' ? 'Update' : 'Save'}
          cancelText="Cancel"
          confirmVariant="primary"
          onConfirm={confirmGrade}
          onCancel={() => setShowGradeConfirm(false)}
          loading={saving}
        />
      )}

      {/* Return Confirmation Dialog */}
      {showReturnConfirm && (
        <ConfirmDialog
          title="Return Submission"
          message="Are you sure you want to return this submission? The student will be notified and can view their grade and feedback."
          confirmText="Return"
          cancelText="Cancel"
          confirmVariant="primary"
          onConfirm={confirmReturn}
          onCancel={() => setShowReturnConfirm(false)}
        />
      )}
    </div>
  );
};

export default GradingView;
