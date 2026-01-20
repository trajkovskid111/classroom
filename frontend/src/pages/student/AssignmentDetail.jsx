import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, FileText, CheckCircle, AlertCircle, Upload } from 'lucide-react';
import { format, isAfter } from 'date-fns';
import assignmentService from '../../services/assignmentService';
import fileService from '../../services/fileService';
import FileList from '../../components/common/FileList';

const AssignmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadFiles = useCallback(async () => {
    try {
      const filesResponse = await fileService.getAssignmentFiles(id);
      setFiles(filesResponse.data);
    } catch (err) {
      console.error('Failed to load files:', err);
    }
  }, [id]);

  const fetchAssignment = useCallback(async () => {
    try {
      setLoading(true);
      const response = await assignmentService.getStudentAssignment(id);
      setAssignment(response.data);
      
      // Load assignment files
      await loadFiles();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load assignment');
    } finally {
      setLoading(false);
    }
  }, [id, loadFiles]);

  useEffect(() => {
    fetchAssignment();
  }, [id, fetchAssignment]);

  const getStatusInfo = () => {
    if (!assignment) return null;

    const now = new Date();
    const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null;

    if (assignment.submissionStatus?.submitted) {
      return {
        icon: CheckCircle,
        text: 'Submitted',
        color: 'text-green-600',
        bgColor: 'bg-green-100'
      };
    }

    if (dueDate && isAfter(now, dueDate)) {
      return {
        icon: AlertCircle,
        text: 'Overdue',
        color: 'text-red-600',
        bgColor: 'bg-red-100'
      };
    }

    if (dueDate && dueDate.getTime() - now.getTime() < 7 * 24 * 60 * 60 * 1000) { // 7 days
      return {
        icon: Clock,
        text: 'Due Soon',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-100'
      };
    }

    return {
      icon: Clock,
      text: 'Not Submitted',
      color: 'text-gray-600',
      bgColor: 'bg-gray-100'
    };
  };

  const handleSubmitAssignment = async () => {
    try {
      // Navigate to submission page for this assignment
      navigate(`/student/assignments/${id}/submit`);
    } catch (err) {
      console.error('Error navigating to submission:', err);
      setError('Failed to open submission page');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-800">{error}</p>
          <button
            onClick={() => navigate('/student/assignments')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center">
          <p className="text-gray-500">Assignment not found</p>
          <button
            onClick={() => navigate('/student/assignments')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Assignments
          </button>
        </div>
      </div>
    );
  }

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo?.icon;

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{assignment.title}</h1>
            <p className="text-gray-600 mt-2">
              {assignment.classroom?.name} • {assignment.topic || 'No topic'}
            </p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full ${statusInfo?.bgColor}`}>
            {StatusIcon && <StatusIcon className={`w-4 h-4 ${statusInfo?.color}`} />}
            <span className={`text-sm font-medium ${statusInfo?.color}`}>
              {statusInfo?.text}
            </span>
          </div>
        </div>
      </div>

      {/* Assignment Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Due Date
          </h2>
          {assignment.dueDate ? (
            <p className="text-gray-700">
              {format(new Date(assignment.dueDate), 'PPP')}
            </p>
          ) : (
            <p className="text-gray-500">No due date set</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Points</h2>
          <p className="text-gray-700">
            {assignment.points || 0} points
          </p>
        </div>
      </div>

      {/* Description */}
      {assignment.description && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Description
          </h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 whitespace-pre-wrap">{assignment.description}</p>
          </div>
        </div>
      )}

      {/* Instructions */}
      {assignment.instructions && (
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Instructions</h2>
          <div className="prose max-w-none">
            <p className="text-gray-700 whitespace-pre-wrap">{assignment.instructions}</p>
          </div>
        </div>
      )}
      {/* Assignment Files */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Assignment Files</h2>
        <FileList files={files} canDelete={false} />
      </div>

      {/* Submission Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Your Submission</h2>

        {assignment.submissionStatus?.submitted ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Assignment submitted</span>
            </div>

            {assignment.submissionStatus.submittedAt && (
              <p className="text-gray-600">
                Submitted on {format(new Date(assignment.submissionStatus.submittedAt), 'PPP')}
              </p>
            )}

            {assignment.submissionStatus.grade?.score !== null && assignment.submissionStatus.grade?.score !== undefined && (
              <div className="bg-gray-50 rounded p-4">
                <h3 className="font-medium mb-2">Grade</h3>
                <p className="text-lg font-semibold">
                  {assignment.submissionStatus.grade.score}/{assignment.points || 0} points
                  {assignment.submissionStatus.grade.percentage !== null && (
                    <span className="text-gray-600 ml-2">
                      ({assignment.submissionStatus.grade.percentage.toFixed(1)}%)
                    </span>
                  )}
                </p>
                {assignment.submissionStatus.feedback && (
                  <div className="mt-2">
                    <h4 className="font-medium">Feedback:</h4>
                    <p className="text-gray-700 mt-1">{assignment.submissionStatus.feedback}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600">You haven't submitted this assignment yet.</p>

            <button
              onClick={handleSubmitAssignment}
              className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Upload className="w-5 h-5" />
              Submit Assignment
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentDetail;