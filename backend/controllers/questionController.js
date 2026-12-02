const Question = require('../models/Question');

// @desc    Create a new question
// @route   POST /api/questions
// @access  Private (Faculty/HOD/Admin)
exports.createQuestion = async (req, res) => {
  const {
    title,
    description,
    marks,
    difficulty,
    topic,
    subject,
    bloomTaxonomy,
    type,
    options,
    correctAnswer,
    explanation
  } = req.body;

  try {
    // If HOD or Admin creates a question, let's auto-approve it
    const status = ['admin', 'hod'].includes(req.user.role) ? 'approved' : 'pending';

    const question = await Question.create({
      title,
      description,
      marks,
      difficulty,
      topic,
      subject,
      bloomTaxonomy,
      type,
      options: type === 'mcq' ? options : [],
      correctAnswer,
      explanation,
      status,
      createdBy: req.user._id,
      approvedBy: status === 'approved' ? req.user._id : null
    });

    const populated = await Question.findById(question._id)
      .populate('topic')
      .populate('subject')
      .populate('createdBy', 'name email role');

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating question', error: error.message });
  }
};

// @desc    Get questions with filters
// @route   GET /api/questions
// @access  Private
exports.getQuestions = async (req, res) => {
  try {
    const { subject, topic, difficulty, bloomTaxonomy, type, status } = req.query;
    const query = {};

    if (subject) query.subject = subject;
    if (topic) query.topic = topic;
    if (difficulty) query.difficulty = difficulty;
    if (bloomTaxonomy) query.bloomTaxonomy = bloomTaxonomy;
    if (type) query.type = type;
    if (status) query.status = status;

    // Faculty can see all approved questions, and their own pending/rejected questions
    if (req.user.role === 'faculty') {
      query.$or = [
        { status: 'approved' },
        { createdBy: req.user._id }
      ];
    }

    const questions = await Question.find(query)
      .populate('topic')
      .populate('subject')
      .populate('createdBy', 'name email role')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching questions', error: error.message });
  }
};

// @desc    Get single question
// @route   GET /api/questions/:id
// @access  Private
exports.getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id)
      .populate('topic')
      .populate('subject')
      .populate('createdBy', 'name email role')
      .populate('approvedBy', 'name email');

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    res.json(question);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching question', error: error.message });
  }
};

// @desc    Update a question (archives previous state in version control)
// @route   PUT /api/questions/:id
// @access  Private (Owner/HOD/Admin)
exports.updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Authorization: only creator, HOD, or Admin can update
    if (
      question.createdBy.toString() !== req.user._id.toString() &&
      !['admin', 'hod'].includes(req.user.role)
    ) {
      return res.status(403).json({ message: 'Not authorized to edit this question' });
    }

    // Store current state in versions before updating
    const archiveVersion = {
      title: question.title,
      description: question.description,
      marks: question.marks,
      difficulty: question.difficulty,
      bloomTaxonomy: question.bloomTaxonomy,
      type: question.type,
      options: question.options,
      correctAnswer: question.correctAnswer,
      explanation: question.explanation,
      updatedBy: req.user._id,
      updatedAt: new Date()
    };

    question.versions.push(archiveVersion);

    // Apply updates
    const fieldsToUpdate = [
      'title',
      'description',
      'marks',
      'difficulty',
      'topic',
      'subject',
      'bloomTaxonomy',
      'type',
      'options',
      'correctAnswer',
      'explanation'
    ];

    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== undefined) {
        question[field] = req.body[field];
      }
    });

    // Reset approval status back to pending upon edit, unless Admin/HOD edited it
    question.status = ['admin', 'hod'].includes(req.user.role) ? 'approved' : 'pending';
    question.feedback = ''; // Clear prior rejection feedback

    await question.save();

    const updated = await Question.findById(question._id)
      .populate('topic')
      .populate('subject')
      .populate('createdBy', 'name email role');

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Error updating question', error: error.message });
  }
};

// @desc    Delete question
// @route   DELETE /api/questions/:id
// @access  Private (Owner/HOD/Admin)
exports.deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    // Only owner, HOD, or Admin can delete
    if (
      question.createdBy.toString() !== req.user._id.toString() &&
      !['admin', 'hod'].includes(req.user.role)
    ) {
      return res.status(403).json({ message: 'Not authorized to delete this question' });
    }

    await question.deleteOne();
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting question', error: error.message });
  }
};

// @desc    Approve or reject a question (Moderator workflow)
// @route   POST /api/questions/:id/moderate
// @access  Private (HOD/Admin)
exports.moderateQuestion = async (req, res) => {
  const { status, feedback } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status. Must be approved or rejected' });
  }

  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      return res.status(404).json({ message: 'Question not found' });
    }

    question.status = status;
    question.feedback = feedback || '';
    question.approvedBy = req.user._id;

    await question.save();

    const populated = await Question.findById(question._id)
      .populate('topic')
      .populate('subject')
      .populate('createdBy', 'name email role')
      .populate('approvedBy', 'name email');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error moderating question', error: error.message });
  }
};
