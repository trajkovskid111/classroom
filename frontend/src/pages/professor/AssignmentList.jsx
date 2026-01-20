import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Search, Filter } from 'lucide-react';
import assignmentService from '../../services/assignmentService';
import AssignmentCard from '../../components/assignment/AssignmentCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';

const AssignmentList = () => {
  const { classroomId } = useParams();
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([]);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    topic: 'all',
    search: ''
  });

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.topic && filters.topic !== 'all') params.topic = filters.topic;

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
        <Button
          onClick={() => navigate(`/classrooms/${classroomId}/assignments/create`)}
          variant="primary"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create Assignment
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none z-10" />
          <Input
            type="text"
            placeholder="Search assignments..."
            value={filters.search}
            onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
            className="pl-10"
          />
        </div>

        <Select
          value={filters.status}
          onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}
          options={[
            { value: 'all', label: 'All Status' },
            { value: 'draft', label: 'Draft' },
            { value: 'published', label: 'Published' },
            { value: 'closed', label: 'Closed' }
          ]}
        />

        {topics.length > 0 && (
          <Select
            value={filters.topic}
            onValueChange={(value) => setFilters(prev => ({ ...prev, topic: value }))}
            options={[
              { value: 'all', label: 'All Topics' },
              ...topics.map(topic => ({ value: topic, label: topic }))
            ]}
          />
        )}
      </div>

      {filteredAssignments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">No assignments found</p>
          <Button
            variant="ghost"
            onClick={() => navigate(`/classrooms/${classroomId}/assignments/create`)}
            className="text-blue-600 hover:underline"
          >
            Create your first assignment
          </Button>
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