import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Users, FileText, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { format } from 'date-fns';
import assignmentService from '../../services/assignmentService';
import fileService from '../../services/fileService';
import FileUploader from '../../components/common/FileUploader';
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
      const response = await assignmentService.getAssignment(id);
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

  const handlePublishToggle = async () => {
    try {
      if (assignment.status === 'published') {
        await assignmentService.unpublishAssignment(id);
      } else {
        await assignmentService.publishAssignment(id);
      }
      // Refresh assignment data
      await fetchAssignment();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update assignment status');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this assignment? This action cannot be undone.')) {
      return;
    }

    try {
      await assignmentService.deleteAssignment(id);
      navigate('/classrooms');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete assignment');
    }
  };

  const handleEdit = () => {
    navigate(`/classrooms/${assignment.classroom.id}/assignments/create`, {
      state: { assignment }
    });
  };

  const handleUploadComplete = () => {
    loadFiles();
  };

  const handleFileDeleted = (fileId) => {
    setFiles((prev) => prev.filter((f) => f._id !== fileId));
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
            onClick={() => navigate('/classrooms')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Back to Classrooms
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
            onClick={() => navigate('/classrooms')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Classrooms
          </button>
        </div>
      </div>
    );
  }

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
          <div className="flex gap-2">
            <button
              onClick={handleEdit}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={handlePublishToggle}
              className={`flex items-center gap-2 px-4 py-2 rounded ${
                assignment.status === 'published'
                  ? 'bg-yellow-600 text-white hover:bg-yellow-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {assignment.status === 'published' ? (
                <>
                  <EyeOff className="w-4 h-4" />
                  Unpublish
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4" />
                  Publish
                </>
              )}
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Status Badge */}
      <div className="mb-6">
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          assignment.status === 'published'
            ? 'bg-green-100 text-green-800'
            : assignment.status === 'draft'
            ? 'bg-gray-100 text-gray-800'
            : 'bg-red-100 text-red-800'
        }`}>
          {assignment.status}
        </span>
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
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5" />
            Points
          </h2>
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
        <FileList
          files={files}
          canDelete={true}
          onFileDeleted={handleFileDeleted}
        />
      </div>

      {/* Upload Files */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Upload Files</h2>
        {assignment && assignment.id ? (
          <FileUploader
            contextType="assignment"
            contextId={assignment.id}
            assignmentId={assignment.id}
            onUploadComplete={handleUploadComplete}
          />
        ) : (
          <p className="text-gray-500">Loading assignment details...</p>
        )}
      </div>

      {/* Statistics */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold mb-4">Assignment Statistics</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {assignment.submissionCount || 0}
            </div>
            <div className="text-gray-600">Submissions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {assignment.gradedCount || 0}
            </div>
            <div className="text-gray-600">Graded</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {assignment.pendingCount || 0}
            </div>
            <div className="text-gray-600">Pending</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignmentDetail;