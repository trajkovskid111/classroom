const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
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
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  classroom: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Classroom',
    required: true
  },
  type: {
    type: String,
    enum: ['assignment', 'submission'],
    required: true
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
fileSchema.index({ assignment: 1, type: 1 });
fileSchema.index({ classroom: 1 });
fileSchema.index({ uploadedBy: 1 });

// Virtual for file URL (would be used in production with proper file serving)
fileSchema.virtual('url').get(function() {
  return `/api/v1/files/${this._id}/download`;
});

// Ensure virtual fields are serialized
fileSchema.set('toJSON', { virtuals: true });
fileSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('File', fileSchema);