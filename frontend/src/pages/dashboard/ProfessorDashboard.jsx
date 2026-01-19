import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, FileText, Users, Archive } from 'lucide-react';
import classroomService from '../../services/classroomService';
import ClassroomCard from '../../components/classroom/ClassroomCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';

const ProfessorDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [classrooms, setClassrooms] = useState([]);
  const [stats, setStats] = useState({
    totalClassrooms: 0,
    activeClassrooms: 0,
    archivedClassrooms: 0,
    totalStudents: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch active classrooms
      const activeResponse = await classroomService.getOwnedClassrooms({ status: 'active' });
      const archivedResponse = await classroomService.getOwnedClassrooms({ status: 'archived' });
      
      const allClassrooms = activeResponse.data || [];
      const archivedClassrooms = archivedResponse.data || [];
      
      // Calculate stats
      const totalStudents = allClassrooms.reduce((sum, classroom) => sum + (classroom.studentCount || 0), 0);
      
      setClassrooms(allClassrooms.slice(0, 6)); // Show recent 6 classrooms
      setStats({
        totalClassrooms: allClassrooms.length + archivedClassrooms.length,
        activeClassrooms: allClassrooms.length,
        archivedClassrooms: archivedClassrooms.length,
        totalStudents
      });
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (classroomId) => {
    try {
      await classroomService.archiveClassroom(classroomId);
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to archive classroom');
    }
  };

  const handleDelete = async (classroomId) => {
    try {
      await classroomService.deleteClassroom(classroomId);
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to delete classroom');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={fetchDashboardData} />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Professor Dashboard</h1>
        <button
          onClick={() => navigate('/classrooms/create')}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          <Plus className="w-5 h-5" />
          Create Classroom
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Total Classrooms</h2>
              <p className="text-3xl font-bold text-blue-600">{stats.totalClassrooms}</p>
            </div>
            <BookOpen className="w-10 h-10 text-blue-500 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Active Classrooms</h2>
              <p className="text-3xl font-bold text-green-600">{stats.activeClassrooms}</p>
            </div>
            <BookOpen className="w-10 h-10 text-green-500 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Total Students</h2>
              <p className="text-3xl font-bold text-purple-600">{stats.totalStudents}</p>
            </div>
            <Users className="w-10 h-10 text-purple-500 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Archived</h2>
              <p className="text-3xl font-bold text-amber-600">{stats.archivedClassrooms}</p>
            </div>
            <Archive className="w-10 h-10 text-amber-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Recent Classrooms */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Recent Classrooms</h2>
          {classrooms.length > 0 && (
            <button
              onClick={() => navigate('/classrooms')}
              className="text-blue-600 hover:underline text-sm"
            >
              View all
            </button>
          )}
        </div>

        {classrooms.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Classrooms Yet</h3>
            <p className="text-gray-500 mb-4">Create your first classroom to get started</p>
            <button
              onClick={() => navigate('/classrooms/create')}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              Create Classroom
            </button>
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

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => navigate('/classrooms/create')}
            className="flex items-center gap-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
          >
            <Plus className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Create Classroom</h3>
              <p className="text-sm text-gray-600">Start a new classroom</p>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/classrooms')}
            className="flex items-center gap-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
          >
            <BookOpen className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">My Classrooms</h3>
              <p className="text-sm text-gray-600">View all classrooms</p>
            </div>
          </button>
          
          <button
            onClick={() => navigate('/classrooms?status=archived')}
            className="flex items-center gap-3 p-4 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-left"
          >
            <Archive className="w-6 h-6 text-amber-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Archived</h3>
              <p className="text-sm text-gray-600">View archived classrooms</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfessorDashboard;