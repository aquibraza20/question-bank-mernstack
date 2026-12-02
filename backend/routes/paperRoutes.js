const express = require('express');
const router = express.Router();
const {
  generatePaper,
  getPapers,
  getPaperById,
  downloadPDF
} = require('../controllers/paperController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/generate', protect, authorize('admin', 'examcell', 'hod'), generatePaper);
router.get('/', protect, getPapers);
router.get('/:id', protect, getPaperById);
router.get('/:id/download/:setIdx', protect, downloadPDF);

module.exports = router;
