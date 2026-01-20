import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, BookOpen, FileText, Users } from 'lucide-react';
import classroomService from '../../services/classroomService';
import assignmentService from '../../services/assignmentService';
import ClassroomCard from '../../components/classroom/ClassroomCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import Button from '../../components/ui/Button';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [classrooms, setClassrooms] = useState([]);
  const [stats, setStats] = useState({
    enrolledClassrooms: 0,
    activeClassrooms: 0,
    upcomingAssignments: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch enrolled classrooms and upcoming assignments
      const [classroomsResponse, upcomingResponse] = await Promise.all([
        classroomService.getEnrolledClassrooms({ status: 'active' }),
        assignmentService.getUpcomingAssignments(7)
      ]);
      
      const enrolledClassrooms = classroomsResponse.data || [];
      const upcomingAssignments = upcomingResponse.data || [];
      
      setClassrooms(enrolledClassrooms.slice(0, 6)); // Show recent 6 classrooms
      setStats({
        enrolledClassrooms: enrolledClassrooms.length,
        activeClassrooms: enrolledClassrooms.filter(c => !c.isArchived).length,
        upcomingAssignments: upcomingAssignments.length
      });
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={fetchDashboardData} />;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Student Dashboard</h1>
        <Button
          onClick={() => navigate('/classrooms/join')}
          className="flex items-center gap-2 px-4 py-2"
        >
          <Plus className="w-5 h-5" />
          Join Classroom
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Enrolled Classrooms</h2>
              <p className="text-3xl font-bold text-blue-600">{stats.enrolledClassrooms}</p>
            </div>
            <BookOpen className="w-10 h-10 text-blue-500 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Active Classes</h2>
              <p className="text-3xl font-bold text-green-600">{stats.activeClassrooms}</p>
            </div>
            <BookOpen className="w-10 h-10 text-green-500 opacity-20" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-gray-600 mb-1">Upcoming Assignments</h2>
              <p className="text-3xl font-bold text-purple-600">{stats.upcomingAssignments}</p>
              <p className="text-xs text-gray-500 mt-1">Due in next 7 days</p>
            </div>
            <FileText className="w-10 h-10 text-purple-500 opacity-20" />
          </div>
        </div>
      </div>

      {/* Recent Classrooms */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">My Classrooms</h2>
          {classrooms.length > 0 && (
            <Button
              variant="ghost"
              onClick={() => navigate('/enrolled')}
              className="text-blue-600 hover:underline text-sm"
            >
              View all
            </Button>
          )}
        </div>

        {classrooms.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Classrooms Yet</h3>
            <p className="text-gray-500 mb-4">Join your first classroom using an invite code</p>
            <Button
              onClick={() => navigate('/classrooms/join')}
              className="px-6 py-2"
            >
              Join Classroom
            </Button>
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

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
            variant="outline"
            onClick={() => navigate('/classrooms/join')}
            className="flex items-center gap-3 p-4 text-left"
          >
            <Plus className="w-6 h-6 text-blue-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Join Classroom</h3>
              <p className="text-sm text-gray-600">Enter an invite code</p>
            </div>
          </Button>
          
          <Button
            variant="outline"
            onClick={() => navigate('/enrolled')}
            className="flex items-center gap-3 p-4 text-left"
          >
            <BookOpen className="w-6 h-6 text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">My Classrooms</h3>
              <p className="text-sm text-gray-600">View all enrolled classrooms</p>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;