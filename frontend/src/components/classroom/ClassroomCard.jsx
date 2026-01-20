import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Book, Users, Archive } from 'lucide-react';
import ConfirmDialog from '../common/ConfirmDialog';
import Button from '../ui/Button';

const ClassroomCard = ({ classroom, role, onArchive, onDelete }) => {
  const navigate = useNavigate();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleClick = () => {
    navigate(`/classrooms/${classroom.id}`);
  };

  const handleArchive = (e) => {
    e.stopPropagation();
    onArchive?.(classroom.id);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    setShowDeleteConfirm(true);
  };

  const confirmDelete = () => {
    onDelete?.(classroom.id);
  };

  return (
    <div
      className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
      onClick={handleClick}
    >
      {/* Cover */}
      <div
        className="h-24 flex items-end p-4"
        style={{ backgroundColor: classroom.coverColor || '#1976d2' }}
      >
        <h3 className="text-white text-xl font-bold truncate">
          {classroom.name}
        </h3>
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
          <Book className="w-4 h-4" />
          <span className="truncate">{classroom.subject || 'No subject'}</span>
        </div>

        {classroom.section && (
          <div className="text-gray-500 text-sm mb-2">
            Section: {classroom.section}
          </div>
        )}

        <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
          <Users className="w-4 h-4" />
          <span>{classroom.studentCount || 0} students</span>
        </div>

        {classroom.owner && (
          <div className="text-sm text-gray-700 mb-3">
            <span className="font-medium">Owner:</span> {classroom.owner.fullName}
          </div>
        )}

        {classroom.isArchived && (
          <div className="flex items-center gap-1 text-amber-600 text-sm mb-3">
            <Archive className="w-4 h-4" />
            <span>Archived</span>
          </div>
        )}

        {role === 'professor' && (
          <div className="flex gap-2 pt-3 border-t">
            <Button
              variant="ghost"
              onClick={handleArchive}
              className="flex-1 px-3 py-1.5 text-sm"
            >
              {classroom.isArchived ? 'Unarchive' : 'Archive'}
            </Button>
            <Button
              variant="ghost"
              onClick={handleDelete}
              className="flex-1 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
            >
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Classroom"
        message={`Are you sure you want to delete "${classroom.name}"? This action cannot be undone and will delete all assignments and submissions.`}
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
        onConfirm={() => {
          confirmDelete();
          setShowDeleteConfirm(false);
        }}
      />
    </div>
  );
};

export default ClassroomCard;