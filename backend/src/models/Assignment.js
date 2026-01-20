const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assignment title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters']
    },
    instructions: {
      type: String,
      trim: true,
      maxlength: [10000, 'Instructions cannot exceed 10000 characters']
    },
    classroom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Classroom',
      required: [true, 'Assignment must belong to a classroom'],
      index: true
    },
    topic: {
      type: String,
      trim: true,
      maxlength: [100, 'Topic cannot exceed 100 characters'],
      index: true
    },
    module: {
      type: String,
      trim: true,
      maxlength: [100, 'Module cannot exceed 100 characters']
    },
    dueDate: {
      type: Date,
      index: true
    },
    points: {
      type: Number,
      min: [0, 'Points cannot be negative'],
      max: [1000, 'Points cannot exceed 1000'],
      default: 100
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'closed'],
      default: 'draft',
      index: true
    },
    attachments: [
      {
        filename: {
          type: String,
          required: true
        },
        originalName: {
          type: String,
          required: true
        },
        mimetype: {
          type: String,
          required: true
        },
        size: {
          type: Number,
          required: true
        },
        path: {
          type: String,
          required: true
        },
        uploadedAt: {
          type: Date,
          default: Date.now
        }
      }
    ],
    settings: {
      allowLateSubmissions: {
        type: Boolean,
        default: true
      },
      allowResubmissions: {
        type: Boolean,
        default: false
      },
      maxSubmissions: {
        type: Number,
        default: 1,
        min: 1,
        max: 10
      },
      gradingType: {
        type: String,
        enum: ['points', 'percentage', 'pass-fail'],
        default: 'points'
      }
    },
    allowResubmission: {
      type: Boolean,
      default: false
    },
    maxAttempts: {
      type: Number,
      default: null,
      min: [1, 'Max attempts must be at least 1']
    },
    resubmissionDeadline: {
      type: Date,
      default: null
    },
    publishedAt: {
      type: Date
    },
    closedAt: {
      type: Date
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes for common queries
assignmentSchema.index({ classroom: 1, status: 1 });
assignmentSchema.index({ classroom: 1, dueDate: 1 });
assignmentSchema.index({ classroom: 1, topic: 1 });
assignmentSchema.index({ dueDate: 1, status: 1 });

// Pre-remove hook for cleanup
const fileOrganization = require('../utils/fileOrganization');
assignmentSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  try {
    // Delete all assignment files
    await fileOrganization.deleteAssignmentFiles(this.classroom, this._id);
    next();
  } catch (error) {
    next(error);
  }
});

// Virtual for checking if assignment is overdue
assignmentSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate) return false;
  return this.dueDate < new Date() && this.status === 'published';
});

// Virtual for checking if assignment is upcoming
assignmentSchema.virtual('isUpcoming').get(function() {
  if (!this.dueDate || this.status !== 'published') return false;
  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
  return this.dueDate <= threeDaysFromNow && this.dueDate >= new Date();
});

// Virtual for time remaining
assignmentSchema.virtual('timeRemaining').get(function() {
  if (!this.dueDate || this.dueDate < new Date()) return null;

  const now = new Date();
  const diff = this.dueDate - now;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  return { days, hours, totalHours: Math.floor(diff / (1000 * 60 * 60)) };
});

// Virtual for submission count
assignmentSchema.virtual('submissions', {
  ref: 'Submission',
  localField: '_id',
  foreignField: 'assignment',
  count: true
});

/**
 * Instance Methods
 */

// Publish assignment
assignmentSchema.methods.publish = function() {
  if (this.status === 'published') {
    throw new Error('Assignment is already published');
  }
  this.status = 'published';
  this.publishedAt = new Date();
  return this.save();
};

// Unpublish assignment
assignmentSchema.methods.unpublish = function() {
  if (this.status !== 'published') {
    throw new Error('Assignment is not published');
  }
  this.status = 'draft';
  this.publishedAt = null;
  return this.save();
};

// Close assignment
assignmentSchema.methods.close = function() {
  if (this.status === 'closed') {
    throw new Error('Assignment is already closed');
  }
  this.status = 'closed';
  this.closedAt = new Date();
  return this.save();
};

// Reopen assignment
assignmentSchema.methods.reopen = function() {
  if (this.status !== 'closed') {
    throw new Error('Assignment is not closed');
  }
  this.status = 'published';
  this.closedAt = null;
  return this.save();
};

// Check if user can submit
assignmentSchema.methods.canSubmit = function() {
  if (this.status !== 'published') return false;
  if (this.status === 'closed') return false;
  if (!this.settings.allowLateSubmissions && this.isOverdue) return false;
  return true;
};

// Add attachment
assignmentSchema.methods.addAttachment = function(fileData) {
  this.attachments.push(fileData);
  return this.save();
};

// Remove attachment
assignmentSchema.methods.removeAttachment = function(attachmentId) {
  this.attachments = this.attachments.filter(
    att => att._id.toString() !== attachmentId.toString()
  );
  return this.save();
};

/**
 * Static Methods
 */

// Get all assignments for a classroom
assignmentSchema.statics.getByClassroom = function(classroomId, filters = {}) {
  const query = { classroom: classroomId };

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.topic) {
    query.topic = filters.topic;
  }

  let queryBuilder = this.find(query)
    .populate('createdBy', 'firstName lastName email')
    .sort(filters.sortBy || '-createdAt');

  return queryBuilder;
};

// Get published assignments for students
assignmentSchema.statics.getPublishedForClassroom = function(classroomId, options = {}) {
  const query = {
    classroom: classroomId,
    status: 'published'
  };

  if (options.topic) {
    query.topic = options.topic;
  }

  return this.find(query)
    .populate('createdBy', 'firstName lastName')
    .sort(options.sortBy || 'dueDate');
};

// Get upcoming assignments
assignmentSchema.statics.getUpcoming = function(classroomId, daysAhead = 7) {
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysAhead);

  return this.find({
    classroom: classroomId,
    status: 'published',
    dueDate: {
      $gte: now,
      $lte: futureDate
    }
  })
    .populate('createdBy', 'firstName lastName')
    .sort('dueDate');
};

// Get overdue assignments
assignmentSchema.statics.getOverdue = function(classroomId) {
  return this.find({
    classroom: classroomId,
    status: 'published',
    dueDate: { $lt: new Date() }
  })
    .populate('createdBy', 'firstName lastName')
    .sort('dueDate');
};

// Get assignments by topic
assignmentSchema.statics.getByTopic = function(classroomId, topic) {
  return this.find({
    classroom: classroomId,
    topic: topic,
    status: 'published'
  })
    .populate('createdBy', 'firstName lastName')
    .sort('dueDate');
};

// Get all topics for a classroom
assignmentSchema.statics.getTopics = async function(classroomId) {
  const topics = await this.distinct('topic', {
    classroom: classroomId,
    topic: { $ne: null, $ne: '' }
  });
  return topics;
};

/**
 * Pre-save hooks
 */

// Validate due date
assignmentSchema.pre('save', function() {
  if (this.dueDate && this.dueDate < new Date() && this.isNew && this.status === 'published') {
    throw new Error('Due date cannot be in the past for published assignments');
  }
});

// Auto-publish validation
assignmentSchema.pre('save', function() {
  if (this.isModified('status') && this.status === 'published') {
    if (!this.title) {
      throw new Error('Cannot publish assignment without a title');
    }
  }
});

const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;