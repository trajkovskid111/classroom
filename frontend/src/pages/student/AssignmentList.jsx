import React, { useState, useEffect } from 'react';
import { Clock, AlertCircle } from 'lucide-react';
import assignmentService from '../../services/assignmentService';
import AssignmentCard from '../../components/assignment/AssignmentCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Button from '../../components/ui/Button';

const StudentAssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [overdue, setOverdue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const [allRes, upcomingRes, overdueRes] = await Promise.all([
        assignmentService.getStudentAssignments(),
        assignmentService.getUpcomingAssignments(7),
        assignmentService.getOverdueAssignments()
      ]);

      setAssignments(Array.isArray(allRes?.data) ? allRes.data : []);
      setUpcoming(Array.isArray(upcomingRes?.data) ? upcomingRes.data : []);
      setOverdue(Array.isArray(overdueRes?.data) ? overdueRes.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getDisplayAssignments = () => {
    switch (activeTab) {
      case 'upcoming':
        return upcoming || [];
      case 'overdue':
        return overdue || [];
      default:
        return assignments || [];
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Assignments</h1>

      {/* Alert Banners */}
      {upcoming.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4 flex items-center gap-2">
          <Clock className="w-5 h-5 text-amber-600" />
          <span className="text-amber-800">
            You have {upcoming.length} assignment{upcoming.length !== 1 ? 's' : ''} due this week
          </span>
        </div>
      )}

      {overdue.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-800">
            You have {overdue.length} overdue assignment{overdue.length !== 1 ? 's' : ''}
          </span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        {['all', 'upcoming', 'overdue'].map(tab => (
          <Button
            key={tab}
            variant="ghost"
            onClick={() => setActiveTab(tab)}
            className={`pb-2 px-4 font-medium ${
              activeTab === tab
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
            {tab === 'upcoming' && upcoming.length > 0 && ` (${upcoming.length})`}
            {tab === 'overdue' && overdue.length > 0 && ` (${overdue.length})`}
          </Button>
        ))}
      </div>

      {/* Assignment Grid */}
      {getDisplayAssignments().length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">No {activeTab} assignments</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {getDisplayAssignments().map(assignment => (
            <AssignmentCard
              key={assignment.id}
              assignment={assignment}
              role="student"
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default StudentAssignmentList;