import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import assignmentService from '../../services/assignmentService';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';
import Switch from '../../components/ui/Switch';
import DateTimePicker from '../../components/ui/DateTimePicker';

const CreateAssignment = () => {
  const { classroomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const editingAssignment = location.state?.assignment;
  const isEditMode = !!editingAssignment;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    instructions: '',
    topic: '',
    dueDate: '',
    points: 100,
    allowLateSubmissions: true,
    allowResubmissions: false
  });

  // Load assignment data if editing
  useEffect(() => {
    if (editingAssignment) {
      setFormData({
        title: editingAssignment.title || '',
        description: editingAssignment.description || '',
        instructions: editingAssignment.instructions || '',
        topic: editingAssignment.topic || '',
        dueDate: editingAssignment.dueDate || '',
        points: editingAssignment.points || 100,
        allowLateSubmissions: editingAssignment.settings?.allowLateSubmissions ?? true,
        allowResubmissions: editingAssignment.settings?.allowResubmissions ?? false
      });
    }
  }, [editingAssignment]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e, publish = false) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const assignmentData = {
        ...formData,
        classroom: classroomId,
        points: parseInt(formData.points),
        settings: {
          allowLateSubmissions: formData.allowLateSubmissions,
          allowResubmissions: formData.allowResubmissions
        }
      };

      let response;
      if (isEditMode) {
        // Update existing assignment
        response = await assignmentService.updateAssignment(
          editingAssignment._id,
          assignmentData
        );
      } else {
        // Create new assignment
        response = await assignmentService.createAssignment(assignmentData);
      }

      if (publish && response.data.status !== 'published') {
        await assignmentService.publishAssignment(response.data.id || response.data._id);
      }

      navigate(`/classrooms/${classroomId}/assignments`);
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'create'} assignment`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </Button>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {isEditMode ? 'Edit Assignment' : 'Create Assignment'}
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title *
          </label>
          <Input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            placeholder="e.g., Homework 1: Variables and Data Types"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            placeholder="Brief description of the assignment"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Instructions
          </label>
          <Textarea
            name="instructions"
            value={formData.instructions}
            onChange={handleChange}
            rows={6}
            placeholder="Detailed instructions for students"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Topic/Module
            </label>
            <Input
              type="text"
              name="topic"
              value={formData.topic}
              onChange={handleChange}
              placeholder="e.g., JavaScript Basics"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Points
            </label>
            <Input
              type="number"
              name="points"
              value={formData.points}
              onChange={handleChange}
              min="0"
              max="1000"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Due Date
          </label>
          <DateTimePicker
            value={formData.dueDate}
            onChange={(value) => setFormData(prev => ({ ...prev, dueDate: value }))}
            placeholder="Select due date and time"
            minDate={new Date()}
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Switch
              name="allowLateSubmissions"
              id="allowLateSubmissions"
              checked={formData.allowLateSubmissions}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowLateSubmissions: checked }))}
            />
            <label htmlFor="allowLateSubmissions" className="text-sm text-gray-700">
              Allow late submissions
            </label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              name="allowResubmissions"
              id="allowResubmissions"
              checked={formData.allowResubmissions}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowResubmissions: checked }))}
            />
            <label htmlFor="allowResubmissions" className="text-sm text-gray-700">
              Allow resubmissions
            </label>
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <Button
            type="button"
            onClick={() => navigate(-1)}
            variant="outline"
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            isLoading={loading}
            variant="secondary"
            className="flex-1"
          >
            {isEditMode ? 'Update Draft' : 'Save as Draft'}
          </Button>
          <Button
            type="button"
            onClick={(e) => handleSubmit(e, true)}
            isLoading={loading}
            variant="primary"
            className="flex-1"
          >
            {isEditMode ? 'Update & Publish' : 'Create & Publish'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateAssignment;