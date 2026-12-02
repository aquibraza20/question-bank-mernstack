const Question = require('../models/Question');
const QuestionPaper = require('../models/QuestionPaper');
const Subject = require('../models/Subject');
const User = require('../models/User');
const Department = require('../models/Department');

// @desc    Get complete dashboard stats
// @route   GET /api/analytics/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Core counters
    const totalQuestions = await Question.countDocuments({});
    const approvedQuestions = await Question.countDocuments({ status: 'approved' });
    const pendingQuestions = await Question.countDocuments({ status: 'pending' });
    const totalPapers = await QuestionPaper.countDocuments({});
    const totalSubjects = await Subject.countDocuments({});
    const totalDepartments = await Department.countDocuments({});
    const totalUsers = await User.countDocuments({});

    // Percentage of approved questions
    const approvalRate = totalQuestions > 0 ? ((approvedQuestions / totalQuestions) * 100).toFixed(2) : 0;

    // 2. Difficulty Distribution
    const difficultyStats = await Question.aggregate([
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);
    const difficultyDistribution = { easy: 0, medium: 0, hard: 0 };
    difficultyStats.forEach((stat) => {
      if (stat._id in difficultyDistribution) {
        difficultyDistribution[stat._id] = stat.count;
      }
    });

    // 3. Question Type Distribution
    const typeStats = await Question.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    const typeDistribution = {};
    typeStats.forEach((stat) => {
      typeDistribution[stat._id] = stat.count;
    });

    // 4. Bloom's Taxonomy Distribution
    const bloomStats = await Question.aggregate([
      { $group: { _id: '$bloomTaxonomy', count: { $sum: 1 } } }
    ]);
    const bloomDistribution = {
      remember: 0,
      understand: 0,
      apply: 0,
      analyze: 0,
      evaluate: 0,
      create: 0
    };
    bloomStats.forEach((stat) => {
      if (stat._id in bloomDistribution) {
        bloomDistribution[stat._id] = stat.count;
      }
    });

    // 5. Top Subjects (with question counts)
    const subjectStats = await Question.aggregate([
      { $group: { _id: '$subject', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    const populatedSubjectStats = await Promise.all(
      subjectStats.map(async (stat) => {
        const sub = await Subject.findById(stat._id);
        return {
          subjectName: sub ? sub.name : 'Unknown',
          subjectCode: sub ? sub.code : '',
          count: stat.count
        };
      })
    );

    // 6. Recent Questions (last 5)
    const recentQuestions = await Question.find({})
      .populate('subject', 'name code')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // 7. Recent Question Papers (last 5)
    const recentPapers = await QuestionPaper.find({})
      .populate('subject', 'name code')
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 })
      .limit(5);

    // Approval Workflow counts (HOD review)
    const pendingApprovalsCount = await Question.countDocuments({ status: 'pending' });
    const approvedTodayCount = await Question.countDocuments({
      status: 'approved',
      updatedAt: { $gte: new Date(new Date().setHours(0,0,0,0)) }
    });
    const rejectedTodayCount = await Question.countDocuments({
      status: 'rejected',
      updatedAt: { $gte: new Date(new Date().setHours(0,0,0,0)) }
    });

    res.json({
      counters: {
        totalQuestions,
        approvedQuestions,
        pendingQuestions,
        totalPapers,
        totalSubjects,
        totalDepartments,
        totalUsers,
        approvalRate
      },
      difficultyDistribution,
      typeDistribution,
      bloomDistribution,
      topSubjects: populatedSubjectStats,
      recentQuestions,
      recentPapers,
      approvalWorkflow: {
        pendingApprovals: pendingApprovalsCount,
        approvedToday: approvedTodayCount,
        rejectedToday: rejectedTodayCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dashboard analytics', error: error.message });
  }
};
