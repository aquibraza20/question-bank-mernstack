const mongoose = require('mongoose');

const PaperSetSchema = new mongoose.Schema({
  setName: {
    type: String,
    required: true // e.g. 'Set A', 'Set B'
  },
  questions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true
  }]
});

const QuestionPaperSchema = new mongoose.Schema({
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  examType: {
    type: String,
    required: true // e.g. 'End Semester Exam', 'Mid-Term Exam', 'Unit Test'
  },
  totalMarks: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    required: true // in minutes
  },
  difficultyDistribution: {
    easy: { type: Number, default: 30 }, // percentage
    medium: { type: Number, default: 50 }, // percentage
    hard: { type: Number, default: 20 } // percentage
  },
  sections: [{
    sectionName: { type: String, required: true }, // e.g. 'Section A'
    questionType: { type: String, required: true }, // e.g. 'mcq', 'short'
    count: { type: Number, required: true }, // e.g. 10
    marksPerQuestion: { type: Number, required: true }
  }],
  generatedSets: [PaperSetSchema],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved' // default to approved for Exam Cell generation, or allow HOD to review.
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('QuestionPaper', QuestionPaperSchema);
