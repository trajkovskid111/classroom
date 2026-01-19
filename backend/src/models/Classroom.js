const mongoose = require('mongoose');
const crypto = require('crypto');

const classroomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Classroom name is required'],
      trim: true,
      minlength: [3, 'Classroom name must be at least 3 characters'],
      maxlength: [100, 'Classroom name cannot exceed 100 characters']
    },
    section: {
      type: String,
      trim: true,
      maxlength: [50, 'Section cannot exceed 50 characters']
    },
    subject: {
      type: String,
      trim: true,
      maxlength: [100, 'Subject cannot exceed 100 characters']
    },
    room: {
      type: String,
      trim: true,
      maxlength: [50, 'Room cannot exceed 50 characters']
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Classroom must have an owner']
    },
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    inviteCode: {
      type: String,
      unique: true,
      index: true
    },
    coverImage: {
      type: String,
      default: null
    },
    coverColor: {
      type: String,
      default: '#1976d2',
      validate: {
        validator: function(v) {
          return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(v);
        },
        message: 'Invalid color format. Use hex color (e.g., #1976d2)'
      }
    },
    settings: {
      allowStudentComments: {
        type: Boolean,
        default: true
      },
      allowStudentPosts: {
        type: Boolean,
        default: false
      },
      notifyOnNewAssignment: {
        type: Boolean,
        default: true
      },
      notifyOnNewAnnouncement: {
        type: Boolean,
        default: true
      },
      showGradesImmediately: {
        type: Boolean,
        default: false
      }
    },
    status: {
      type: String,
      enum: ['active', 'archived'],
      default: 'active'
    },
    isArchived: {
      type: Boolean,
      default: false
    },
    archivedAt: {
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
classroomSchema.index({ owner: 1, status: 1 });
classroomSchema.index({ students: 1, status: 1 });
classroomSchema.index({ createdAt: -1 });

// Pre-remove hook for cleanup
const fileOrganization = require('../utils/fileOrganization');
classroomSchema.pre('deleteOne', { document: true, query: false }, async function(next) {
  try {
    // Delete all classroom files
    await fileOrganization.deleteClassroomFiles(this._id);
    next();
  } catch (error) {
    next(error);
  }
});

// Virtual for student count
classroomSchema.virtual('studentCount').get(function() {
  return this.students ? this.students.length : 0;
});

// Virtual for full name (combining name and section)
classroomSchema.virtual('fullName').get(function() {
  if (this.section) {
    return `${this.name} - ${this.section}`;
  }
  return this.name;
});

// Generate unique invite code before saving
classroomSchema.pre('save', async function() {
  if (!this.inviteCode) {
    this.inviteCode = await this.constructor.generateUniqueInviteCode();
  }
});

// Update archivedAt timestamp when archiving
classroomSchema.pre('save', function() {
  if (this.isModified('isArchived')) {
    if (this.isArchived) {
      this.archivedAt = new Date();
      this.status = 'archived';
    } else {
      this.archivedAt = null;
      this.status = 'active';
    }
  }
});

/**
 * Generate a unique 6-character invite code
 */
classroomSchema.statics.generateUniqueInviteCode = async function() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let inviteCode;
  let isUnique = false;

  while (!isUnique) {
    inviteCode = '';
    for (let i = 0; i < 6; i++) {
      inviteCode += characters.charAt(Math.floor(Math.random() * characters.length));
    }

    // Check if code already exists
    const existing = await this.findOne({ inviteCode });
    if (!existing) {
      isUnique = true;
    }
  }

  return inviteCode;
};

/**
 * Regenerate invite code
 */
classroomSchema.methods.regenerateInviteCode = async function() {
  this.inviteCode = await this.constructor.generateUniqueInviteCode();
  await this.save();
  return this.inviteCode;
};

/**
 * Add student to classroom
 */
classroomSchema.methods.addStudent = async function(studentId) {
  if (this.students.includes(studentId)) {
    throw new Error('Student is already enrolled in this classroom');
  }

  this.students.push(studentId);
  await this.save();
  return this;
};

/**
 * Remove student from classroom
 */
classroomSchema.methods.removeStudent = async function(studentId) {
  const index = this.students.indexOf(studentId);
  if (index === -1) {
    throw new Error('Student is not enrolled in this classroom');
  }

  this.students.splice(index, 1);
  await this.save();
  return this;
};

/**
 * Check if user is enrolled
 */
classroomSchema.methods.isStudentEnrolled = function(studentId) {
  return this.students.some(student => {
    const id = student._id || student;
    return id.toString() === studentId.toString();
  });
};

/**
 * Check if user is owner
 */
classroomSchema.methods.isOwner = function(userId) {
  // Handle both populated and unpopulated owner
  const ownerId = this.owner._id || this.owner;
  return ownerId.toString() === userId.toString();
};

/**
 * Archive classroom
 */
classroomSchema.methods.archive = async function() {
  this.isArchived = true;
  await this.save();
  return this;
};

/**
 * Unarchive classroom
 */
classroomSchema.methods.unarchive = async function() {
  this.isArchived = false;
  await this.save();
  return this;
};

/**
 * Update settings
 */
classroomSchema.methods.updateSettings = async function(newSettings) {
  Object.assign(this.settings, newSettings);
  await this.save();
  return this;
};

/**
 * Get active classrooms for a user
 */
classroomSchema.statics.getActiveForUser = function(userId, role) {
  const query = { status: 'active' };
  
  if (role === 'professor') {
    query.owner = userId;
  } else {
    query.students = userId;
  }

  return this.find(query)
    .populate('owner', 'firstName lastName email')
    .populate('students', 'firstName lastName email')
    .sort('-createdAt');
};

/**
 * Get archived classrooms for a user
 */
classroomSchema.statics.getArchivedForUser = function(userId, role) {
  const query = { status: 'archived' };
  
  if (role === 'professor') {
    query.owner = userId;
  } else {
    query.students = userId;
  }

  return this.find(query)
    .populate('owner', 'firstName lastName email')
    .sort('-archivedAt');
};

/**
 * Find by invite code
 */
classroomSchema.statics.findByInviteCode = function(inviteCode) {
  return this.findOne({ 
    inviteCode: inviteCode.toUpperCase(), 
    status: 'active' 
  })
    .populate('owner', 'firstName lastName email')
    .populate('students', 'firstName lastName email');
};

const Classroom = mongoose.model('Classroom', classroomSchema);

module.exports = Classroom;