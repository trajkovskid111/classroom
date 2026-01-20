import { useState } from 'react';
import { File, Download, Trash2, Eye } from 'lucide-react';
import fileService from '../../services/fileService';
import FilePreview from './FilePreview';
import ConfirmDialog from './ConfirmDialog';
import Button from '../ui/Button';

const FileList = ({ files, onFileDeleted, canDelete = false }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (mimetype) => {
    if (mimetype.startsWith('image/')) return '🖼️';
    if (mimetype.includes('pdf')) return '📄';
    if (mimetype.includes('word')) return '📝';
    if (mimetype.includes('excel') || mimetype.includes('spreadsheet')) return '📊';
    return '📎';
  };

  const handleDownload = async (file) => {
    try {
      await fileService.downloadFile(file._id, file.originalName);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const handleDelete = async (file) => {
    setDeleteConfirm(file);
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;

    setDeleting(true);
    try {
      await fileService.deleteFile(deleteConfirm._id);
      if (onFileDeleted) {
        onFileDeleted(deleteConfirm._id);
      }
      setDeleteConfirm(null);
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setDeleting(false);
    }
  };

  const handlePreview = (file) => {
    setSelectedFile(file);
    setShowPreview(true);
  };

  const canPreview = (mimetype) => {
    return mimetype.startsWith('image/') || mimetype.includes('pdf');
  };

  if (!files || files.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <File className="h-12 w-12 mx-auto mb-2 opacity-50" />
        <p>No files attached</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {files.map((file) => (
          <div
            key={file._id}
            className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <span className="text-2xl">{getFileIcon(file.mimetype)}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {file.originalName}
              </p>
              <p className="text-xs text-gray-500">
                {formatFileSize(file.size)}
                {file.uploadedBy?.firstName && file.uploadedBy?.lastName && (
                  <> • Uploaded by {file.uploadedBy.firstName} {file.uploadedBy.lastName}</>
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {canPreview(file.mimetype) && (
                <Button
                  variant="ghost"
                  onClick={() => handlePreview(file)}
                  className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                  title="Preview"
                >
                  <Eye className="h-4 w-4 text-gray-600" />
                </Button>
              )}
              <Button
                variant="ghost"
                onClick={() => handleDownload(file)}
                className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                title="Download"
              >
                <Download className="h-4 w-4 text-gray-600" />
              </Button>
              {canDelete && (
                <Button
                  variant="ghost"
                  onClick={() => handleDelete(file)}
                  className="p-2 hover:bg-red-100 rounded-lg transition-colors"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* File Preview Modal */}
      {showPreview && selectedFile && (
        <FilePreview
          file={selectedFile}
          onClose={() => {
            setShowPreview(false);
            setSelectedFile(null);
          }}
        />
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteConfirm}
        onOpenChange={(open) => !open && setDeleteConfirm(null)}
        title="Delete File"
        message={deleteConfirm ? `Are you sure you want to delete "${deleteConfirm.originalName}"? This action cannot be undone.` : ''}
        confirmText="Delete"
        confirmVariant="danger"
        onConfirm={() => {
          confirmDelete();
          setDeleteConfirm(null);
        }}
        loading={deleting}
      />
    </>
  );
};

export default FileList;