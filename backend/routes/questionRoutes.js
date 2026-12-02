const express = require('express');
const router = express.Router();
const {
  createQuestion,
  getQuestions,
  getQuestionById,
  updateQuestion,
  deleteQuestion,
  moderateQuestion
} = require('../controllers/questionController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getQuestions)
  .post(protect, authorize('admin', 'faculty', 'hod'), createQuestion);

router.route('/:id')
  .get(protect, getQuestionById)
  .put(protect, updateQuestion)
  .delete(protect, deleteQuestion);

router.post('/:id/moderate', protect, authorize('admin', 'hod'), moderateQuestion);

module.exports = router;
