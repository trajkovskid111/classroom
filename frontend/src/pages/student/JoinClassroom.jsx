import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import classroomService from '../../services/classroomService';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/common/ToastContainer';

const JoinClassroom = () => {
  const navigate = useNavigate();
  const { toasts, success, error: showError, removeToast } = useToast();
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await classroomService.joinClassroom(inviteCode.trim().toUpperCase());
      success('Successfully joined classroom!');
      setTimeout(() => {
        navigate(`/classrooms/${response.data.id}`);
      }, 500);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to join classroom';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="bg-white rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Join Classroom</h1>
        <p className="text-gray-600 mb-6">
          Enter the invite code provided by your professor
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="inviteCode" className="block text-sm font-medium text-gray-700 mb-2">
              Invite Code
            </label>
            <input
              type="text"
              id="inviteCode"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              required
              minLength={6}
              maxLength={6}
              pattern="[A-Z0-9]{6}"
              className="w-full px-4 py-3 text-center text-2xl font-mono tracking-widest border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
              placeholder="ABC123"
            />
            <p className="mt-2 text-sm text-gray-500">
              Enter the 6-character code
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || inviteCode.length !== 6}
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Joining...' : 'Join Classroom'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default JoinClassroom;