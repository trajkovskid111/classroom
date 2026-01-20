import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import classroomService from '../../services/classroomService';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/common/ToastContainer';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Button from '../../components/ui/Button';

const CreateClassroom = () => {
  const navigate = useNavigate();
  const { toasts, success, error: showError, removeToast } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    section: '',
    subject: '',
    room: '',
    description: '',
    coverColor: '#1976d2'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await classroomService.createClassroom(formData);
      success('Classroom created successfully!');
      setTimeout(() => {
        navigate(`/classrooms/${response.data.id}`);
      }, 500);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to create classroom';
      setError(errorMsg);
      showError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const colorOptions = [
    { value: '#1976d2', label: 'Blue' },
    { value: '#388e3c', label: 'Green' },
    { value: '#d32f2f', label: 'Red' },
    { value: '#7b1fa2', label: 'Purple' },
    { value: '#f57c00', label: 'Orange' },
    { value: '#0288d1', label: 'Light Blue' },
    { value: '#c2185b', label: 'Pink' },
    { value: '#5d4037', label: 'Brown' }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      {/* Header */}
      <Button
        variant="ghost"
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </Button>

      <h1 className="text-3xl font-bold text-gray-900 mb-8">Create Classroom</h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Classroom Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
            Classroom Name *
          </label>
          <Input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            minLength={3}
            maxLength={100}
            placeholder="e.g., Advanced Web Development"
          />
        </div>

        {/* Subject */}
        <div>
          <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
            Subject
          </label>
          <Input
            type="text"
            id="subject"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            maxLength={100}
            placeholder="e.g., Computer Science"
          />
        </div>

        {/* Section and Room */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="section" className="block text-sm font-medium text-gray-700 mb-2">
              Section
            </label>
            <Input
              type="text"
              id="section"
              name="section"
              value={formData.section}
              onChange={handleChange}
              maxLength={50}
              placeholder="e.g., A"
            />
          </div>
          <div>
            <label htmlFor="room" className="block text-sm font-medium text-gray-700 mb-2">
              Room
            </label>
            <Input
              type="text"
              id="room"
              name="room"
              value={formData.room}
              onChange={handleChange}
              maxLength={50}
              placeholder="e.g., 101"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
            Description
          </label>
          <Textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            maxLength={500}
            placeholder="Describe your classroom..."
          />
        </div>

        {/* Cover Color */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cover Color
          </label>
          <div className="grid grid-cols-4 gap-3">
            {colorOptions.map((color) => (
              <Button
                key={color.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, coverColor: color.value }))}
                className={`h-12 rounded-lg border-2 transition ${
                  formData.coverColor === color.value
                    ? 'border-gray-900 ring-2 ring-offset-2 ring-gray-900'
                    : 'border-gray-300'
                }`}
                style={{ backgroundColor: color.value }}
                title={color.label}
              />
            ))}
          </div>
        </div>

        {/* Buttons */}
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
            variant="primary"
            className="flex-1"
          >
            Create Classroom
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateClassroom;