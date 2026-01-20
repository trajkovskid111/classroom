import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CheckCircle, AlertCircle, Book } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import ConfirmDialog from '../common/ConfirmDialog';
import Button from '../ui/Button';

const AssignmentCard = ({ assignment, role, onPublish, onDelete }) => {
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!assignment || !assignment.id) {
    return null;
  }

  const getStatusBadge = () => {
    if (role === 'professor') {
      const badges = {
        draft: 'bg-gray-100 text-gray-700',
        published: 'bg-green-100 text-green-700',
        closed: 'bg-red-100 text-red-700'
      };
      return (
        <span className={`px-2 py-1 rounded text-xs font-medium ${badges[assignment.status]}`}>
          {assignment.status}
        </span>
      );
    }

    if (assignment.submissionStatus?.submitted) {
      return (
        <span className="px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 flex items-center gap-1">
          <CheckCircle className="w-3 h-3" />
          Submitted
        </span>
      );
    }

    if (assignment.isOverdue) {
      return (
        <span className="px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-700 flex items-center gap-1">
          <AlertCircle className="w-3 h-3" />
          Overdue
        </span>
      );
    }

    if (assignment.isUpcoming) {
      return (
        <span className="px-2 py-1 rounded text-xs font-medium bg-amber-100 text-amber-700">
          Due soon
        </span>
      );
    }

    return null;
  };

  const handleClick = () => {
    if (role === 'professor') {
      navigate(`/assignments/${assignment.id}`);
    } else {
      navigate(`/student/assignments/${assignment.id}`);
    }
  };

  return (
    <div
      className="bg-white rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer p-4"
      onClick={handleClick}
    >
      <div className="flex justify-between items-start mb-3">
        <h3 className="text-lg font-semibold text-gray-900 flex-1">{assignment.title}</h3>
        {getStatusBadge()}
      </div>

      {assignment.topic && (
        <div className="text-sm text-gray-600 mb-2">
          Topic: {assignment.topic}
        </div>
      )}

      {assignment.description && (
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
          {assignment.description}
        </p>
      )}

      {role === 'student' && assignment.classroom && (
        <div className="flex items-center gap-2 mb-2">
          <Book className="w-4 h-4 text-gray-500" />
          <span className="text-sm font-medium text-gray-700">
            {assignment.classroom.name}
          </span>
        </div>
      )}

      <div className="flex items-center gap-4 text-sm text-gray-500">
        {assignment.dueDate && (
          <div className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDistanceToNow(new Date(assignment.dueDate), { addSuffix: true })}</span>
          </div>
        )}
        {assignment.points && (
          <div>{assignment.points} points</div>
        )}
      </div>

      {role === 'professor' && (
        <div className="flex gap-2 mt-3 pt-3 border-t">
          <Button
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              onPublish?.(assignment.id);
            }}
            className="flex-1 px-3 py-1.5 text-sm"
          >
            {assignment.status === 'published' ? 'Unpublish' : 'Publish'}
          </Button>
          <Button
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              setShowDeleteConfirm(true);
            }}
            className="flex-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Assignment"
        message={`Are you sure you want to delete "${assignment.title}"? This will permanently delete all submissions and cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
        onConfirm={() => {
          onDelete?.(assignment.id);
          setShowDeleteConfirm(false);
        }}
      />
    </div>
  );
};

export default AssignmentCard;