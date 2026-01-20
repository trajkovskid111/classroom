import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, X, File, AlertCircle } from 'lucide-react';
import fileService from '../../services/fileService';
import Button from '../ui/Button';

const FileUploader = ({
  contextType,
  contextId,
  assignmentId,
  onUploadComplete,
  maxFiles = 5,
  maxSizeMB = 10,
  acceptedFileTypes = {
    'application/pdf': ['.pdf'],
    'application/msword': ['.doc'],
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    'image/*': ['.png', '.jpg', '.jpeg', '.gif'],
    'text/plain': ['.txt'],
  },
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadQueue, setUploadQueue] = useState([]);
  const [error, setError] = useState(null);

  const onDrop = useCallback(
    async (acceptedFiles, rejectedFiles) => {
      setError(null);

      // Validate required props
      if (!contextType || !contextId || contextId === 'undefined') {
        setError('Invalid upload context. Please refresh the page and try again.');
        return;
      }

      // Handle rejected files
      if (rejectedFiles.length > 0) {
        const errors = rejectedFiles.map((file) => {
          const errorMessage = file.errors[0]?.message || 'File rejected';
          return `${file.file.name}: ${errorMessage}`;
        });
        setError(errors.join(', '));
        return;
      }

      // Check total number of files
      if (uploadQueue.length + acceptedFiles.length > maxFiles) {
        setError(`Maximum ${maxFiles} files allowed`);
        return;
      }

      // Initialize upload queue
      const newQueue = acceptedFiles.map((file) => ({
        file,
        progress: 0,
        status: 'pending',
        error: null,
      }));

      setUploadQueue((prev) => [...prev, ...newQueue]);

      // Start uploading
      setUploading(true);

      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        const queueIndex = uploadQueue.length + i;

        try {
          // Update status to uploading
          setUploadQueue((prev) =>
            prev.map((item, idx) =>
              idx === queueIndex ? { ...item, status: 'uploading' } : item
            )
          );

          // Upload file
          await fileService.uploadFile(
            file,
            contextType,
            contextId,
            assignmentId,
            (progress) => {
              setUploadQueue((prev) =>
                prev.map((item, idx) =>
                  idx === queueIndex ? { ...item, progress } : item
                )
              );
            }
          );

          // Mark as complete
          setUploadQueue((prev) =>
            prev.map((item, idx) =>
              idx === queueIndex
                ? { ...item, status: 'complete', progress: 100 }
                : item
            )
          );
        } catch (err) {
          // Mark as error
          setUploadQueue((prev) =>
            prev.map((item, idx) =>
              idx === queueIndex
                ? {
                    ...item,
                    status: 'error',
                    error: err.message || 'Upload failed',
                  }
                : item
            )
          );
        }
      }

      setUploading(false);
      if (onUploadComplete) {
        onUploadComplete();
      }
    },
    [contextType, contextId, assignmentId, uploadQueue, maxFiles, onUploadComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: acceptedFileTypes,
    maxSize: maxSizeMB * 1024 * 1024,
    maxFiles,
  });

  const removeFromQueue = (index) => {
    setUploadQueue((prev) => prev.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-4">
      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-colors duration-200
          ${
            isDragActive
              ? 'border-blue-500 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }
          ${uploading ? 'pointer-events-none opacity-50' : ''}
        `}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
        <p className="text-sm text-gray-600">
          {isDragActive
            ? 'Drop files here...'
            : 'Drag & drop files here, or click to select'}
        </p>
        <p className="text-xs text-gray-500 mt-2">
          Max {maxFiles} files, up to {maxSizeMB}MB each
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-800 text-sm">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* Upload Queue */}
      {uploadQueue.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-medium text-gray-700">Upload Queue</h4>
          {uploadQueue.map((item, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
            >
              <File className="h-5 w-5 text-gray-400 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {item.file.name}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  {item.status === 'uploading' && (
                    <div className="flex-1">
                      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all duration-300"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {item.progress}%
                      </p>
                    </div>
                  )}
                  {item.status === 'complete' && (
                    <p className="text-xs text-green-600">✓ Uploaded</p>
                  )}
                  {item.status === 'error' && (
                    <p className="text-xs text-red-600">{item.error}</p>
                  )}
                </div>
              </div>
              {item.status !== 'uploading' && (
                <Button
                  variant="ghost"
                  onClick={() => removeFromQueue(index)}
                  className="p-1 hover:bg-gray-200 rounded"
                >
                  <X className="h-4 w-4 text-gray-500" />
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUploader;