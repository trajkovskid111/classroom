import { X } from 'lucide-react';
import Button from '../ui/Button';

const FilePreview = ({ file, onClose }) => {
  // Generate preview URL
  const previewUrl = `${import.meta.env.VITE_API_URL}/files/${file._id}/download`;

  const isImage = file.mimetype.startsWith('image/');
  const isPdf = file.mimetype.includes('pdf');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-lg shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-medium text-gray-900 truncate">
            {file.originalName}
          </h3>
          <Button
            variant="ghost"
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Preview Content */}
        <div className="p-4 overflow-auto" style={{ maxHeight: 'calc(90vh - 80px)' }}>
          {isImage && (
            <img
              src={previewUrl}
              alt={file.originalName}
              className="max-w-full h-auto mx-auto"
            />
          )}
          {isPdf && (
            <iframe
              src={previewUrl}
              className="w-full h-[600px] border-0"
              title={file.originalName}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default FilePreview;