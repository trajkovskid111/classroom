import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import classroomService from '../../services/classroomService';
import ClassroomCard from '../../components/classroom/ClassroomCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/common/ToastContainer';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';

const ClassroomList = () => {
  const navigate = useNavigate();
  const { toasts, success, error: showError, removeToast } = useToast();
  const [classrooms, setClassrooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  const fetchClassrooms = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await classroomService.getOwnedClassrooms({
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

  const handleArchive = async (classroomId) => {
    try {
      const classroom = classrooms.find(c => c._id === classroomId);
      if (classroom.isArchived) {
        await classroomService.unarchiveClassroom(classroomId);
        success('Classroom unarchived successfully');
      } else {
        await classroomService.archiveClassroom(classroomId);
        success('Classroom archived successfully');
      }
      fetchClassrooms();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to archive classroom';
      showError(errorMsg);
    }
  };

  const handleDelete = async (classroomId) => {
    try {
      await classroomService.deleteClassroom(classroomId);
      success('Classroom deleted successfully');
      fetchClassrooms();
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to delete classroom';
      showError(errorMsg);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={fetchClassrooms} />;

  return (
    <div className="container mx-auto px-4 py-8">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Classrooms</h1>
        <Button
          onClick={() => navigate('/classrooms/create')}
          className="flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-5 h-5" />
          Create Classroom
        </Button>
      </div>

      {/* Filters */}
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

      {/* Classroom Grid */}
      {classrooms.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">
            {searchQuery || statusFilter === 'archived'
              ? 'No classrooms found'
              : 'You haven\'t created any classrooms yet'}
          </p>
          {!searchQuery && statusFilter === 'active' && (
            <Button
              variant="ghost"
              onClick={() => navigate('/classrooms/create')}
              className="text-blue-600 hover:underline"
            >
              Create your first classroom
            </Button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classrooms.map((classroom) => (
            <ClassroomCard
              key={classroom.id}
              classroom={classroom}
              role="professor"
              onArchive={handleArchive}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ClassroomList;