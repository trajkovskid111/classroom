const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { BadRequestError } = require('../utils/customErrors');

// Allowed file types
const ALLOWED_TYPES = {
  documents: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  images: ['image/jpeg', 'image/png', 'image/gif'],
  text: ['text/plain']
};

const ALL_ALLOWED_TYPES = [
  ...ALLOWED_TYPES.documents,
  ...ALLOWED_TYPES.images,
  ...ALLOWED_TYPES.text
];

// File extensions mapping
const ALLOWED_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png', '.gif'
];

// Configure storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    let uploadPath = 'uploads/';

    // Determine upload directory based on upload type
    if (req.uploadType === 'assignment') {
      const { classroomId, assignmentId } = req.uploadContext || {};
      uploadPath = path.join('uploads', 'classrooms', classroomId, 'assignments', assignmentId);
    } else if (req.uploadType === 'submission') {
      const { classroomId, studentId } = req.uploadContext || {};
      uploadPath = path.join('uploads', 'classrooms', classroomId, 'submissions', studentId);
    } else if (req.uploadType === 'classroom') {
      const { classroomId } = req.uploadContext || {};
      uploadPath = path.join('uploads', 'classrooms', classroomId);
    }

    // Create directory if it doesn't exist
    fs.mkdirSync(uploadPath, { recursive: true });

    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    // Generate unique filename
    const uniqueSuffix = crypto.randomBytes(8).toString('hex');
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 50);

    const filename = `${basename}_${timestamp}_${uniqueSuffix}${ext}`;
    cb(null, filename);
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  // Check file type
  if (!ALL_ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(
      new BadRequestError(
        `Invalid file type. Allowed types: PDF, DOC, DOCX, TXT, JPG, PNG, GIF`
      ),
      false
    );
  }

  // Check file extension
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(
      new BadRequestError(
        `Invalid file extension. Allowed extensions: ${ALLOWED_EXTENSIONS.join(', ')}`
      ),
      false
    );
  }

  cb(null, true);
};

// Create multer instance
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB per file
    files: 5 // Max 5 files per upload
  }
});

/**
 * Middleware to set upload context
 */
const setUploadContext = (type) => {
  return async (req, res, next) => {
    req.uploadType = type;
    req.uploadContext = {};

    try {
      // Extract context from request
      if (type === 'assignment') {
        req.uploadContext.assignmentId = req.params.assignmentId || req.params.id;
        
        // For assignments, we need to look up the classroom from the assignment
        const Assignment = require('../models/Assignment');
        const assignment = await Assignment.findById(req.uploadContext.assignmentId);
        if (assignment) {
          req.uploadContext.classroomId = assignment.classroom.toString();
        }
      } else if (type === 'submission') {
        req.uploadContext.assignmentId = req.params.assignmentId;
        
        // For submissions, we need to look up the classroom from the assignment
        const Assignment = require('../models/Assignment');
        const assignment = await Assignment.findById(req.uploadContext.assignmentId);
        if (assignment) {
          req.uploadContext.classroomId = assignment.classroom.toString();
          req.uploadContext.studentId = req.user._id.toString();
        }
      } else if (type === 'classroom') {
        req.uploadContext.classroomId = req.params.classroomId || req.params.id;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Error handler for multer errors
 */
const handleUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 10MB'
      });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        message: 'Too many files. Maximum is 5 files per upload'
      });
    }
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        message: 'Unexpected field in upload'
      });
    }
  }
  next(err);
};

/**
 * Delete uploaded files (cleanup on error)
 */
const deleteFiles = (files) => {
  if (!files) return;

  const fileArray = Array.isArray(files) ? files : [files];

  fileArray.forEach(file => {
    try {
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
    } catch (error) {
      console.error('Error deleting file:', error);
    }
  });
};

/**
 * Delete file by path
 */
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting file:', error);
    return false;
  }
};

/**
 * Get file metadata
 */
const getFileMetadata = (file) => {
  return {
    filename: file.filename,
    originalName: file.originalname,
    mimetype: file.mimetype,
    size: file.size,
    path: file.path,
    uploadedAt: new Date()
  };
};

/**
 * Validate file before processing
 */
const validateFile = (file) => {
  if (!file) {
    throw new BadRequestError('No file provided');
  }

  // Additional validation can be added here
  // e.g., virus scanning, content validation, etc.

  return true;
};

module.exports = {
  upload,
  setUploadContext,
  handleUploadError,
  deleteFiles,
  deleteFile,
  getFileMetadata,
  validateFile,
  ALLOWED_TYPES,
  ALLOWED_EXTENSIONS
};