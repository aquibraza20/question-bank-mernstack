const mongoose = require('mongoose');

const VersionSchema = new mongoose.Schema({
  title: String,
  description: String,
  marks: Number,
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard']
  },
  bloomTaxonomy: {
    type: String,
    enum: ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']
  },
  type: {
    type: String,
    enum: ['mcq', 'true_false', 'short', 'long', 'case_study', 'programming']
  },
  options: [String],
  correctAnswer: String,
  explanation: String,
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const QuestionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  marks: {
    type: Number,
    required: true,
    min: 1
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard']
  },
  topic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  bloomTaxonomy: {
    type: String,
    required: true,
    enum: ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']
  },
  type: {
    type: String,
    required: true,
    enum: ['mcq', 'true_false', 'short', 'long', 'case_study', 'programming']
  },
  options: {
    type: [String],
    default: []
  },
  correctAnswer: {
    type: String,
    trim: true
  },
  explanation: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  feedback: {
    type: String,
    trim: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  versions: [VersionSchema]
}, {
  timestamps: true
});

module.exports = mongoose.model('Question', QuestionSchema);
