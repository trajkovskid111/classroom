import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import classroomService from '../../services/classroomService';
import ClassroomCard from '../../components/classroom/ClassroomCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';

const EnrolledClassrooms = () => {
  const navigate = useNavigate();
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  const fetchClassrooms = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await classroomService.getEnrolledClassrooms({
        search: searchQuery,
        status: statusFilter
      });
      setClassrooms(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load classrooms');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    fetchClassrooms();
  }, [fetchClassrooms]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={fetchClassrooms} />;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Classrooms</h1>
        <Button
          onClick={() => navigate('/classrooms/join')}
          variant="primary"
        >
          <Plus className="w-5 h-5 mr-2" />
          Join Classroom
        </Button>
      </div>

      <div className="flex gap-4 mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none z-10" />
          <Input
            type="text"
            placeholder="Search classrooms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={setStatusFilter}
          options={[
            { value: 'active', label: 'Active' },
            { value: 'archived', label: 'Archived' }
          ]}
        />
      </div>

      {classrooms.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">
            {searchQuery || statusFilter === 'archived'
              ? 'No classrooms found'
              : 'You haven\'t joined any classrooms yet'}
          </p>
          {!searchQuery && statusFilter === 'active' && (
            <Button
              variant="ghost"
              onClick={() => navigate('/classrooms/join')}
              className="text-blue-600 hover:underline"
            >
              Join your first classroom
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classrooms.map((classroom) => (
            <ClassroomCard
              key={classroom.id}
              classroom={classroom}
              role="student"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default EnrolledClassrooms;