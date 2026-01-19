const fs = require('fs');
const path = require('path');

/**
 * Ensure directory exists
 */
const ensureDirectoryExists = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

/**
 * Delete directory recursively
 */
const deleteDirectory = (dirPath) => {
  if (fs.existsSync(dirPath)) {
    fs.rmSync(dirPath, { recursive: true, force: true });
  }
};

/**
 * Get file size in human-readable format
 */
const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Check if file is image
 */
const isImage = (mimetype) => {
  return mimetype.startsWith('image/');
};

/**
 * Check if file is document
 */
const isDocument = (mimetype) => {
  return ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(mimetype);
};

/**
 * Get file extension
 */
const getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase();
};

/**
 * Sanitize filename
 */
const sanitizeFilename = (filename) => {
  return filename
    .replace(/[^a-zA-Z0-9.-]/g, '_')
    .replace(/_{2,}/g, '_')
    .substring(0, 255);
};

/**
 * Get directory size
 */
const getDirectorySize = (dirPath) => {
  let size = 0;

  if (fs.existsSync(dirPath)) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const stats = fs.statSync(filePath);

      if (stats.isFile()) {
        size += stats.size;
      } else if (stats.isDirectory()) {
        size += getDirectorySize(filePath);
      }
    });
  }

  return size;
};

/**
 * Count files in directory
 */
const countFilesInDirectory = (dirPath) => {
  let count = 0;

  if (fs.existsSync(dirPath)) {
    const files = fs.readdirSync(dirPath);

    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const stats = fs.statSync(filePath);

      if (stats.isFile()) {
        count++;
      } else if (stats.isDirectory()) {
        count += countFilesInDirectory(filePath);
      }
    });
  }

  return count;
};

module.exports = {
  ensureDirectoryExists,
  deleteDirectory,
  formatFileSize,
  isImage,
  isDocument,
  getFileExtension,
  sanitizeFilename,
  getDirectorySize,
  countFilesInDirectory
};