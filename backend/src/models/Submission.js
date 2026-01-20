const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    assignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Assignment',
      required: [true, 'Assignment is required'],
      index: true
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student is required'],
      index: true
    },
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: [true, 'Classroom is required'],
      index: true
    },
    status: {
      type: String,
      enum: {
        values: ['draft', 'submitted', 'graded', 'returned'],
        message: 'Status must be draft, submitted, graded, or returned'
      },
      default: 'draft',
      index: true
    },
    content: {
      type: String,
      trim: true,
      maxlength: [5000, 'Content cannot exceed 5000 characters']
    },
    files: [
      {
        fileId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'File'
        },
        filename: String,
        originalName: String,
        size: Number,
        mimetype: String,
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    submittedAt: {
      type: Date,
      default: null
    },
    grade: {
      score: {
        type: Number,
        default: null,
        min: [0, 'Score cannot be negative']
      },
      maxScore: {
        type: Number,
        default: null
      },
      percentage: {
        type: Number,
        default: null,
        min: [0, 'Percentage cannot be less than 0'],
        max: [100, 'Percentage cannot exceed 100']
      },
      letterGrade: {
        type: String,
        enum: ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'D-', 'F', null],
        default: null
      },
      passFail: {
        type: String,
        enum: ['pass', 'fail', null],
        default: null
      }
    },
    feedback: {
      type: String,
      trim: true,
      maxlength: [2000, 'Feedback cannot exceed 2000 characters']
    },
    privateComments: {
      type: String,
      trim: true,
      maxlength: [1000, 'Private comments cannot exceed 1000 characters']
    },
    gradedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    gradedAt: {
      type: Date,
      default: null
    },
    isLate: {
      type: Boolean,
      default: false
    },
    lateBy: {
      days: {
        type: Number,
        default: 0
      },
      hours: {
        type: Number,
        default: 0
      },
      minutes: {
        type: Number,
        default: 0
      }
    },
    attemptNumber: {
      type: Number,
      default: 1,
      min: [1, 'Attempt number must be at least 1']
    },
    previousAttempts: [
      {
        submittedAt: Date,
        score: Number,
        percentage: Number,
        feedback: String
      }
    ],
    isResubmission: {
      type: Boolean,
      default: false
    },
    returnedAt: {
      type: Date,
      default: null
    },
    viewedByStudent: {
      type: Boolean,
      default: false
    },
    viewedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for performance
submissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
submissionSchema.index({ classroom: 1, status: 1 });
submissionSchema.index({ student: 1, status: 1 });
submissionSchema.index({ submittedAt: -1 });
submissionSchema.index({ gradedAt: -1 });

// Virtual for formatted grade
submissionSchema.virtual('formattedGrade').get(function() {
  if (this.grade.letterGrade) {
    return this.grade.letterGrade;
  }
  if (this.grade.passFail) {
    return this.grade.passFail.toUpperCase();
  }
  if (this.grade.percentage !== null) {
    return `${this.grade.percentage}%`;
  }
  if (this.grade.score !== null && this.grade.maxScore !== null) {
    return `${this.grade.score}/${this.grade.maxScore}`;
  }
  return 'Not graded';
});

// Virtual for submission time info
submissionSchema.virtual('submissionTimeInfo').get(function() {
  if (!this.submittedAt) {
    return { status: 'Not submitted', isLate: false };
  }
  
  return {
    submittedAt: this.submittedAt,
    isLate: this.isLate,
    lateBy: this.isLate ? this.lateBy : null
  };
});

/**
 * Calculate if submission is late and by how much
 */
submissionSchema.methods.calculateLateness = async function() {
  const Assignment = mongoose.model('Assignment');
  const assignment = await Assignment.findById(this.assignment);

  if (!assignment || !assignment.dueDate || !this.submittedAt) {
    return { isLate: false };
  }

  const dueDate = new Date(assignment.dueDate);
  const submittedDate = new Date(this.submittedAt);

  if (submittedDate <= dueDate) {
    return { isLate: false };
  }

  // Calculate time difference
  const diffMs = submittedDate - dueDate;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  const lateBy = {
    days: diffDays,
    hours: diffHours % 24,
    minutes: diffMins % 60
  };

  this.isLate = true;
  this.lateBy = lateBy;

  return { isLate: true, lateBy };
};

/**
 * Submit the submission
 */
submissionSchema.methods.submit = async function() {
  if (this.status === 'submitted' || this.status === 'graded') {
    throw new Error('Submission already submitted');
  }

  this.status = 'submitted';
  this.submittedAt = new Date();

  // Calculate lateness
  await this.calculateLateness();

  return await this.save();
};

/**
 * Grade the submission
 */
submissionSchema.methods.gradeSubmission = async function(gradeData, gradedBy) {
  const { score, maxScore, percentage, letterGrade, passFail, feedback, privateComments } = gradeData;

  // Store previous attempt if resubmitting
  if (this.status === 'graded' && this.grade.score !== null) {
    this.previousAttempts.push({
      submittedAt: this.submittedAt,
      score: this.grade.score,
      percentage: this.grade.percentage,
      feedback: this.feedback
    });
    this.attemptNumber += 1;
    this.isResubmission = true;
  }

  // Update grade
  this.grade.score = score !== undefined ? score : null;
  this.grade.maxScore = maxScore !== undefined ? maxScore : null;
  this.grade.percentage = percentage !== undefined ? percentage : null;
  this.grade.letterGrade = letterGrade || null;
  this.grade.passFail = passFail || null;

  this.feedback = feedback || '';
  this.privateComments = privateComments || '';
  this.gradedBy = gradedBy;
  this.gradedAt = new Date();
  this.status = 'graded';

  return await this.save();
};

/**
 * Return graded submission to student
 */
submissionSchema.methods.returnToStudent = async function() {
  if (this.status !== 'graded') {
    throw new Error('Submission must be graded before returning');
  }

  this.status = 'returned';
  this.returnedAt = new Date();

  return await this.save();
};

/**
 * Mark as viewed by student
 */
submissionSchema.methods.markAsViewed = async function() {
  this.viewedByStudent = true;
  this.viewedAt = new Date();
  return await this.save();
};

/**
 * Check if submission can be edited
 */
submissionSchema.methods.isEditable = function() {
  return this.status === 'draft';
};

/**
 * Check if submission can be resubmitted
 */
submissionSchema.methods.canResubmit = async function() {
  const Assignment = mongoose.model('Assignment');
  const assignment = await Assignment.findById(this.assignment);

  if (!assignment) {
    return false;
  }

  // Check if assignment allows resubmissions
  if (!assignment.allowResubmission) {
    return false;
  }

  // Check max attempts
  if (assignment.maxAttempts && this.attemptNumber >= assignment.maxAttempts) {
    return false;
  }

  // Check if still within resubmission window
  if (assignment.resubmissionDeadline) {
    return new Date() <= assignment.resubmissionDeadline;
  }

  return true;
};

/**
 * Add file to submission
 */
submissionSchema.methods.addFile = function(fileData) {
  this.files.push({
    fileId: fileData._id,
    filename: fileData.filename,
    originalName: fileData.originalName,
    size: fileData.size,
    mimetype: fileData.mimetype,
    uploadedAt: new Date()
  });
  return this.save();
};

/**
 * Remove file from submission
 */
submissionSchema.methods.removeFile = function(fileId) {
  this.files = this.files.filter(f => f.fileId.toString() !== fileId.toString());
  return this.save();
};

/**
 * Static: Get submissions by assignment
 */
submissionSchema.statics.getByAssignment = function(assignmentId, filters = {}) {
  const query = { assignment: assignmentId };

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.isLate !== undefined) {
    query.isLate = filters.isLate;
  }

  return this.find(query)
    .populate('student', 'firstName lastName email avatar')
    .populate('gradedBy', 'firstName lastName email')
    .sort({ submittedAt: -1 });
};

/**
 * Static: Get submissions by student
 */
submissionSchema.statics.getByStudent = function(studentId, classroomId = null) {
  const query = { student: studentId };

  if (classroomId) {
    query.classroom = classroomId;
  }

  return this.find(query)
    .populate('assignment', 'title dueDate points')
    .populate('classroom', 'name section')
    .sort({ submittedAt: -1 });
};

/**
 * Static: Get submission statistics for assignment
 */
submissionSchema.statics.getSubmissionStats = async function(assignmentId) {
  const total = await this.countDocuments({ assignment: assignmentId });
  const submitted = await this.countDocuments({ 
    assignment: assignmentId,
    status: { $in: ['submitted', 'graded', 'returned'] }
  });
  const graded = await this.countDocuments({
    assignment: assignmentId,
    status: { $in: ['graded', 'returned'] }
  });
  const late = await this.countDocuments({
    assignment: assignmentId,
    isLate: true
  });

  return {
    total,
    submitted,
    graded,
    late,
    pending: total - submitted,
    submissionRate: total > 0 ? ((submitted / total) * 100).toFixed(2) : 0,
    gradingRate: submitted > 0 ? ((graded / submitted) * 100).toFixed(2) : 0
  };
};

/**
 * Static: Get grade distribution
 */
submissionSchema.statics.getGradeDistribution = async function(assignmentId) {
  const submissions = await this.find({
    assignment: assignmentId,
    'grade.percentage': { $ne: null }
  }).select('grade.percentage');

  const distribution = {
    'A (90-100)': 0,
    'B (80-89)': 0,
    'C (70-79)': 0,
    'D (60-69)': 0,
    'F (0-59)': 0
  };

  submissions.forEach(sub => {
    const pct = sub.grade.percentage;
    if (pct >= 90) distribution['A (90-100)']++;
    else if (pct >= 80) distribution['B (80-89)']++;
    else if (pct >= 70) distribution['C (70-79)']++;
    else if (pct >= 60) distribution['D (60-69)']++;
    else distribution['F (0-59)']++;
  });

  return distribution;
};

/**
 * Pre-save hook - auto-calculate percentage
 */
submissionSchema.pre('save', function() {
  if (this.grade.score !== null && this.grade.maxScore !== null && this.grade.maxScore > 0) {
    this.grade.percentage = Math.round((this.grade.score / this.grade.maxScore) * 100);
  }
});

const Submission = mongoose.model('Submission', submissionSchema);

module.exports = Submission;
