import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import assignmentService from '../../services/assignmentService';
import SubmissionForm from '../../components/submission/SubmissionForm';
import Button from '../../components/ui/Button';

const SubmitAssignment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAssignment = async () => {
      try {
        setLoading(true);
        const response = await assignmentService.getStudentAssignment(id);
        setAssignment(response.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load assignment');
      } finally {
        setLoading(false);
      }
    };

    fetchAssignment();
  }, [id]);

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
          <Button
            variant="danger"
            onClick={() => navigate('/student/assignments')}
            className="mt-4 px-4 py-2"
          >
            Back to Assignments
          </Button>
        </div>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center">
          <p className="text-gray-500">Assignment not found</p>
          <Button
            onClick={() => navigate('/student/assignments')}
            className="mt-4 px-4 py-2"
          >
            Back to Assignments
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => navigate(`/student/assignments/${id}`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Assignment
        </Button>
        <h1 className="text-3xl font-bold text-gray-900">{assignment.title}</h1>
        <p className="text-gray-600 mt-2">
          {assignment.classroom?.name} • {assignment.topic || 'No topic'}
        </p>
      </div>

      {/* Assignment Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Due Date</p>
            <p className="font-medium">
              {assignment.dueDate 
                ? new Date(assignment.dueDate).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })
                : 'No due date'}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Points</p>
            <p className="font-medium">{assignment.points || 0} points</p>
          </div>
        </div>
        {assignment.instructions && (
          <div className="mt-4">
            <p className="text-sm text-gray-600 mb-2">Instructions</p>
            <p className="text-gray-800 whitespace-pre-wrap">{assignment.instructions}</p>
          </div>
        )}
      </div>

      {/* Submission Form */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <SubmissionForm assignmentId={id} assignment={assignment} />
      </div>
    </div>
  );
};

export default SubmitAssignment;
