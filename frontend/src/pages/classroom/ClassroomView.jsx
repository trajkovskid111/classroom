import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Users, Copy, RefreshCw, UserMinus, Crown, FileText, MessageSquare } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import classroomService from '../../services/classroomService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/common/ToastContainer';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const ClassroomView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toasts, success, error: showError, removeToast } = useToast();
  const [classroom, setClassroom] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [regeneratingCode, setRegeneratingCode] = useState(false);
  const [activeTab, setActiveTab] = useState('stream');

  const fetchClassroom = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await classroomService.getClassroom(id);
      setClassroom(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load classroom');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchStudents = useCallback(async () => {
    if (user?.role !== 'professor') return;

    try {
      setStudentsLoading(true);
      const response = await classroomService.getStudents(id);
      setStudents(response.data);
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setStudentsLoading(false);
    }
  }, [id, user?.role]);

  useEffect(() => {
    fetchClassroom();
  }, [fetchClassroom]);

  useEffect(() => {
    if (classroom && user?.role === 'professor') {
      fetchStudents();
    }
  }, [classroom, user?.role, fetchStudents]);

  const handleRegenerateCode = async () => {
    try {
      setRegeneratingCode(true);
      const response = await classroomService.regenerateInviteCode(id);
      setClassroom(prev => ({
        ...prev,
        inviteCode: response.data.inviteCode,
        inviteCodeExpiry: response.data.inviteCodeExpiry
      }));
      success('Invite code regenerated successfully');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to regenerate invite code';
      showError(errorMsg);
    } finally {
      setRegeneratingCode(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(classroom.inviteCode);
    success('Invite code copied to clipboard');
  };

  const handleRemoveStudent = async (studentId) => {
    if (!window.confirm('Are you sure you want to remove this student from the classroom?')) {
      return;
    }

    try {
      await classroomService.removeStudent(id, studentId);
      setStudents(prev => prev.filter(student => student.id !== studentId));
      // Update student count
      setClassroom(prev => ({
        ...prev,
        studentCount: prev.studentCount - 1
      }));
      success('Student removed successfully');
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to remove student';
      showError(errorMsg);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} onRetry={fetchClassroom} />;
  if (!classroom) return <ErrorMessage message="Classroom not found" />;

  const isProfessor = user?.role === 'professor';

  return (
    <div className="container mx-auto px-4 py-8">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {/* Header with Back Button */}
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </Button>

      {/* Classroom Header */}
      <div
        className="rounded-lg p-8 mb-8 text-white relative"
        style={{ backgroundColor: classroom.coverColor || '#1976d2' }}
      >
        <h1 className="text-4xl font-bold mb-2">{classroom.name}</h1>
        {classroom.subject && (
          <p className="text-xl opacity-90 mb-2">{classroom.subject}</p>
        )}
        <div className="flex items-center gap-4 text-sm opacity-75">
          {classroom.section && <span>Section: {classroom.section}</span>}
          {classroom.room && <span>Room: {classroom.room}</span>}
          <span>{classroom.studentCount || 0} students</span>
        </div>

        {classroom.isArchived && (
          <div className="absolute top-4 right-4 bg-amber-500 text-black px-3 py-1 rounded-full text-sm font-medium">
            Archived
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-8 mb-8 border-b">
        <Button
          variant="ghost"
          onClick={() => setActiveTab('stream')}
          className={`pb-4 px-2 font-medium flex items-center gap-2 ${
            activeTab === 'stream'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <MessageSquare className="w-5 h-5" />
          Stream
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            if (isProfessor) {
              navigate(`/classrooms/${id}/assignments`);
            } else {
              navigate('/student/assignments');
            }
          }}
          className="pb-4 px-2 font-medium flex items-center gap-2 text-gray-500 hover:text-gray-700"
        >
          <FileText className="w-5 h-5" />
          Assignments
        </Button>
      </div>

      {/* Classroom Content */}
      {activeTab === 'stream' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-2xl font-bold mb-4">About</h2>
              {classroom.description ? (
                <p className="text-gray-700">{classroom.description}</p>
              ) : (
                <p className="text-gray-500 italic">No description provided</p>
              )}
            </div>

            {/* Invite Code Section (Professor only) */}
            {isProfessor && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold mb-4">Invite Students</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Invite Code
                    </label>
                    <div className="flex gap-2">
                      <Input
                        type="text"
                        value={classroom.inviteCode || 'N/A'}
                        readOnly
                        className="flex-1 px-4 py-2 bg-gray-50 font-mono text-center text-lg"
                      />
                    <Button
                      onClick={handleCopyCode}
                      variant="secondary"
                      className="px-4 py-2"
                      title="Copy to clipboard"
                    >
                      <Copy className="w-5 h-5" />
                    </Button>
                    <Button
                      onClick={handleRegenerateCode}
                      disabled={regeneratingCode}
                      className="px-4 py-2"
                      title="Generate new code"
                    >
                      <RefreshCw className={`w-5 h-5 ${regeneratingCode ? 'animate-spin' : ''}`} />
                    </Button>
                  </div>
                  <p className="mt-2 text-sm text-gray-500">
                    Share this code with students to join your classroom
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Professor Info */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Crown className="w-5 h-5 text-yellow-500" />
                Professor
              </h3>
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold mr-4">
                  {classroom.owner?.firstName?.[0]}{classroom.owner?.lastName?.[0]}
                </div>
                <div>
                  <p className="font-medium">
                    {classroom.owner?.firstName} {classroom.owner?.lastName}
                  </p>
                  <p className="text-sm text-gray-500">{classroom.owner?.email}</p>
                </div>
              </div>
            </div>

            {/* Students List (Professor only) */}
            {isProfessor && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Students ({students.length})
                </h3>

                {studentsLoading ? (
                  <LoadingSpinner size="sm" />
                ) : students.length === 0 ? (
                  <p className="text-gray-500 text-sm">No students enrolled yet</p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {students.map((student) => (
                      <div key={student.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center text-white font-semibold mr-3 text-sm">
                            {student.firstName?.[0]}{student.lastName?.[0]}
                          </div>
                          <div>
                            <p className="font-medium text-sm">
                              {student.firstName} {student.lastName}
                            </p>
                            <p className="text-xs text-gray-500">{student.email}</p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          onClick={() => handleRemoveStudent(student.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Remove student"
                        >
                          <UserMinus className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Class Details */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold mb-4">Class Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Status:</span>
                  <span className={classroom.isArchived ? 'text-amber-600' : 'text-green-600'}>
                    {classroom.isArchived ? 'Archived' : 'Active'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Created:</span>
                  <span>{new Date(classroom.createdAt).toLocaleDateString()}</span>
                </div>
                {classroom.inviteCodeExpiry && (
                  <div className="flex justify-between">
                    <span className="font-medium">Code Expires:</span>
                    <span>{new Date(classroom.inviteCodeExpiry).toLocaleDateString()}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClassroomView;