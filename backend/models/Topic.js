const mongoose = require('mongoose');

const TopicSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  }
}, {
  timestamps: true
});

// Ensure topic name is unique per subject
TopicSchema.index({ name: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model('Topic', TopicSchema);
