import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import assignmentService from '../../services/assignmentService';
import AssignmentCard from '../../components/assignment/AssignmentCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const AssignmentList = () => {
  const { classroomId } = useParams();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    topic: '',
    search: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.topic) params.topic = filters.topic;

      const [assignmentsRes, topicsRes] = await Promise.all([
        assignmentService.getClassroomAssignments(classroomId, params),
        assignmentService.getTopics(classroomId)
      ]);

      setAssignments(Array.isArray(assignmentsRes?.data) ? assignmentsRes.data : []);
      setTopics(Array.isArray(topicsRes?.data) ? topicsRes.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  }, [classroomId, filters.status, filters.topic]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handlePublish = async (assignmentId) => {
    try {
      const assignment = assignments.find(a => a._id === assignmentId);
      if (assignment.status === 'published') {
        await assignmentService.unpublishAssignment(assignmentId);
      } else {
        await assignmentService.publishAssignment(assignmentId);
      }
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update assignment');
    }
  };

  const handleDelete = async (assignmentId) => {
    try {
      await assignmentService.deleteAssignment(assignmentId);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete assignment');
    }
  };

  const filteredAssignments = (assignments || []).filter(assignment =>
    assignment.title.toLowerCase().includes(filters.search.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Assignments</h1>
        <button
          onClick={() => navigate(`/classrooms/${classroomId}/assignments/create`)}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          <Plus className="w-5 h-5" />
          Create Assignment
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search assignments..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="w-full pl-10 pr-4 py-2 border rounded-lg"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
          className="px-4 py-2 border rounded-lg"
        >
          <option value="all">All Status</option>
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="closed">Closed</option>
        </select>

        {topics.length > 0 && (
          <select
            value={filters.topic}
            onChange={(e) => setFilters(prev => ({ ...prev, topic: e.target.value }))}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="">All Topics</option>
            {topics.map(topic => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
        )}
      </div>

      {filteredAssignments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">No assignments found</p>
          <button
            onClick={() => navigate(`/classrooms/${classroomId}/assignments/create`)}
            className="text-blue-600 hover:underline"
          >
            Create your first assignment
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAssignments.map(assignment => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              role="professor"
              onPublish={handlePublish}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentList;