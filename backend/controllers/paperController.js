const Question = require('../models/Question');
const QuestionPaper = require('../models/QuestionPaper');
const Subject = require('../models/Subject');
const PDFDocument = require('pdfkit');

// Helper to shuffle an array
const shuffle = (array) => {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

// @desc    Generate randomized question paper sets
// @route   POST /api/papers/generate
// @access  Private (Exam Cell / HOD / Admin)
exports.generatePaper = async (req, res) => {
  const {
    subjectId,
    examType,
    totalMarks,
    duration,
    sections, // Array of: { sectionName, questionType, count, marksPerQuestion, difficultyMix }
    numSets // e.g. 4
  } = req.body;

  try {
    const subject = await Subject.findById(subjectId).populate('department');
    if (!subject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    // Step 1: Fetch all approved questions for this subject
    const allQuestions = await Question.find({
      subject: subjectId,
      status: 'approved'
    });

    if (allQuestions.length === 0) {
      return res.status(400).json({
        message: 'No approved questions found for this subject. Please add and approve questions first.'
      });
    }

    const generatedSets = [];
    const usedQuestionIdsGlobal = new Set(); // Track questions used in previous sets to minimize overlap

    // Step 2: Generate each set
    for (let setIdx = 0; setIdx < numSets; setIdx++) {
      const setName = `Set ${String.fromCharCode(65 + setIdx)}`; // Set A, Set B, etc.
      const setQuestions = [];

      for (const section of sections) {
        const { sectionName, questionType, count, marksPerQuestion, difficultyMix } = section;

        // Calculate difficulty targets for this section
        let easyTarget = 0;
        let mediumTarget = 0;
        let hardTarget = 0;

        if (difficultyMix === 'Easy 60%') {
          easyTarget = Math.round(count * 0.6);
          mediumTarget = count - easyTarget;
        } else if (difficultyMix === 'Medium 60%') {
          mediumTarget = Math.round(count * 0.6);
          easyTarget = Math.round((count - mediumTarget) / 2);
          hardTarget = count - mediumTarget - easyTarget;
        } else if (difficultyMix === 'Hard 60%') {
          hardTarget = Math.round(count * 0.6);
          mediumTarget = count - hardTarget;
        } else {
          // Mixed or custom
          easyTarget = Math.floor(count / 3);
          hardTarget = Math.floor(count / 3);
          mediumTarget = count - easyTarget - hardTarget;
        }

        const targets = [
          { difficulty: 'easy', target: easyTarget },
          { difficulty: 'medium', target: mediumTarget },
          { difficulty: 'hard', target: hardTarget }
        ];

        const sectionSelectedQuestions = [];

        // Fetch candidates matching type and marks
        const candidates = allQuestions.filter(
          (q) => q.type === questionType && q.marks === marksPerQuestion
        );

        if (candidates.length === 0) {
          return res.status(400).json({
            message: `Not enough questions in question bank for ${sectionName} (${questionType} of ${marksPerQuestion} Marks).`
          });
        }

        // Select questions by difficulty
        for (const item of targets) {
          if (item.target <= 0) continue;

          // Filter candidates by difficulty
          let diffCandidates = candidates.filter((q) => q.difficulty === item.difficulty);

          // Sub-filter: prioritize questions not yet used in ANY set
          let freshCandidates = diffCandidates.filter((q) => !usedQuestionIdsGlobal.has(q._id.toString()));

          let pool = freshCandidates.length >= item.target ? freshCandidates : diffCandidates;
          pool = shuffle(pool);

          // Take questions up to the target
          const selected = pool.slice(0, item.target);
          sectionSelectedQuestions.push(...selected);

          // Add to global used set
          selected.forEach((q) => usedQuestionIdsGlobal.add(q._id.toString()));
        }

        // Fallback: If we couldn't meet the target count due to difficulty mismatch, fill with remaining candidates
        if (sectionSelectedQuestions.length < count) {
          const remainingNeeded = count - sectionSelectedQuestions.length;
          const currentSelectedIds = new Set(sectionSelectedQuestions.map((q) => q._id.toString()));
          
          let fallbackPool = candidates.filter((q) => !currentSelectedIds.has(q._id.toString()));
          // Prioritize fresh ones
          let freshFallback = fallbackPool.filter((q) => !usedQuestionIdsGlobal.has(q._id.toString()));
          let finalFallbackPool = freshFallback.length >= remainingNeeded ? freshFallback : fallbackPool;
          
          const extra = shuffle(finalFallbackPool).slice(0, remainingNeeded);
          sectionSelectedQuestions.push(...extra);
          extra.forEach((q) => usedQuestionIdsGlobal.add(q._id.toString()));
        }

        // If we still don't have enough, we fail or return whatever we have.
        if (sectionSelectedQuestions.length < count) {
          return res.status(400).json({
            message: `Insufficient questions in database to complete ${sectionName}. We could only find ${sectionSelectedQuestions.length} matching questions out of ${count} required.`
          });
        }

        setQuestions.push(...sectionSelectedQuestions);
      }

      generatedSets.push({
        setName,
        questions: setQuestions.map((q) => q._id)
      });
    }

    // Save paper metadata
    const questionPaper = await QuestionPaper.create({
      subject: subjectId,
      examType,
      totalMarks,
      duration,
      sections,
      generatedSets,
      createdBy: req.user._id
    });

    const populated = await QuestionPaper.findById(questionPaper._id)
      .populate('subject')
      .populate('createdBy', 'name email')
      .populate({
        path: 'generatedSets.questions',
        populate: [{ path: 'topic' }]
      });

    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error generating question paper', error: error.message });
  }
};

// @desc    Get all question papers
// @route   GET /api/papers
// @access  Private
exports.getPapers = async (req, res) => {
  try {
    const papers = await QuestionPaper.find({})
      .populate('subject')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(papers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching papers', error: error.message });
  }
};

// @desc    Get single paper detail
// @route   GET /api/papers/:id
// @access  Private
exports.getPaperById = async (req, res) => {
  try {
    const paper = await QuestionPaper.findById(req.params.id)
      .populate('subject')
      .populate('createdBy', 'name email')
      .populate({
        path: 'generatedSets.questions',
        populate: [{ path: 'topic' }]
      });

    if (!paper) {
      return res.status(404).json({ message: 'Question paper not found' });
    }

    res.json(paper);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching paper detail', error: error.message });
  }
};

// @desc    Download question paper PDF (Standard Export)
// @route   GET /api/papers/:id/download/:setIdx
// @access  Private
exports.downloadPDF = async (req, res) => {
  try {
    const { id, setIdx } = req.params;
    const isAnswerKey = req.query.key === 'true'; // If true, download the answer key/solutions

    const paper = await QuestionPaper.findById(id)
      .populate('subject')
      .populate({
        path: 'generatedSets.questions',
        populate: [{ path: 'topic' }]
      });

    if (!paper) {
      return res.status(404).json({ message: 'Question paper not found' });
    }

    const set = paper.generatedSets[parseInt(setIdx)];
    if (!set) {
      return res.status(404).json({ message: 'Set not found' });
    }

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    // Stream the PDF response
    let filename = `${paper.subject.code}_${paper.examType.replace(/\s+/g, '_')}_${set.setName}`;
    if (isAnswerKey) filename += '_Answer_Key';
    filename += '.pdf';

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    doc.pipe(res);

    // --- Header ---
    doc
      .fontSize(16)
      .font('Helvetica-Bold')
      .text(paper.subject.name.toUpperCase(), { align: 'center' });
    
    doc
      .fontSize(12)
      .text(`${paper.subject.code} - ${paper.examType.toUpperCase()}`, { align: 'center' });
    
    doc
      .fontSize(11)
      .font('Helvetica')
      .text(`Set Code: ${set.setName}`, { align: 'center' });

    doc.moveDown(1);

    // --- Stats Row ---
    doc.fontSize(10);
    doc.text(`Max Marks: ${paper.totalMarks}`, 50, doc.y, { width: 250 });
    doc.text(`Duration: ${paper.duration} Minutes`, 300, doc.y, { align: 'right' });
    
    doc.moveDown(0.5);
    doc.strokeColor('#aaaaaa').lineWidth(1).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
    doc.moveDown(1);

    if (isAnswerKey) {
      doc
        .fontSize(14)
        .font('Helvetica-Bold')
        .fillColor('#d32f2f')
        .text('ANSWER KEY & MARKING SCHEME', { align: 'center' })
        .fillColor('#000000')
        .font('Helvetica')
        .moveDown(1);
    }

    // --- Questions organized by Sections ---
    let qNumber = 1;
    for (const section of paper.sections) {
      // Find questions belonging to this section's type & marks in this set
      const sectionQuestions = set.questions.filter(
        (q) => q.type === section.questionType && q.marks === section.marksPerQuestion
      );

      if (sectionQuestions.length === 0) continue;

      doc
        .fontSize(12)
        .font('Helvetica-Bold')
        .text(`${section.sectionName.toUpperCase()} - ${section.questionType.toUpperCase()} (${sectionQuestions.length} x ${section.marksPerQuestion} = ${sectionQuestions.length * section.marksPerQuestion} Marks)`, { underline: true });
      
      doc.moveDown(0.5).font('Helvetica').fontSize(10);

      sectionQuestions.forEach((q) => {
        // Question Title and Marks on same line
        const startY = doc.y;
        doc.text(`${qNumber}.  ${q.title}`, 50, startY, { width: 440 });
        doc.text(`[${q.marks}]`, 500, startY, { align: 'right', width: 50 });
        doc.moveDown(0.3);

        // MCQ options
        if (q.type === 'mcq' && q.options && q.options.length > 0) {
          const opts = ['A', 'B', 'C', 'D'];
          q.options.forEach((opt, oIdx) => {
            const label = opts[oIdx] || `${oIdx + 1}`;
            doc.text(`    ${label}. ${opt}`, { indent: 15 });
          });
          doc.moveDown(0.5);
        }

        // Programming / Code Description if any
        if (q.description) {
          doc.fontSize(9).fillColor('#444444').text(`    Description: ${q.description}`, { indent: 15 }).fillColor('#000000').fontSize(10);
          doc.moveDown(0.5);
        }

        // Answer Key Addition
        if (isAnswerKey) {
          doc.moveDown(0.2);
          doc
            .fontSize(9.5)
            .font('Helvetica-Bold')
            .fillColor('#2e7d32')
            .text(`    Correct Answer: `, { indent: 15, continued: true })
            .font('Helvetica')
            .text(q.correctAnswer || 'N/A');
          
          if (q.explanation) {
            doc
              .font('Helvetica-Bold')
              .text(`    Explanation: `, { indent: 15, continued: true })
              .font('Helvetica')
              .text(q.explanation);
          }
          doc.fillColor('#000000').fontSize(10).moveDown(0.8);
        } else {
          doc.moveDown(0.8);
        }

        qNumber++;
      });

      doc.moveDown(1.5);
    }

    // Footer page number
    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Error downloading paper PDF', error: error.message });
  }
};
