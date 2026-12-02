const express = require('express');
const router = express.Router();
const {
  createDepartment,
  getDepartments,
  updateDepartment,
  deleteDepartment,
  createSubject,
  getSubjects,
  updateSubject,
  deleteSubject,
  createTopic,
  getTopics,
  updateTopic,
  deleteTopic,
  getUsers,
  updateUser,
  deleteUser
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Departments
router.route('/departments')
  .get(protect, getDepartments)
  .post(protect, authorize('admin'), createDepartment);
router.route('/departments/:id')
  .put(protect, authorize('admin'), updateDepartment)
  .delete(protect, authorize('admin'), deleteDepartment);

// Subjects
router.route('/subjects')
  .get(protect, getSubjects)
  .post(protect, authorize('admin'), createSubject);
router.route('/subjects/:id')
  .put(protect, authorize('admin'), updateSubject)
  .delete(protect, authorize('admin'), deleteSubject);

// Topics
router.route('/topics')
  .get(protect, getTopics)
  .post(protect, authorize('admin'), createTopic);
router.route('/topics/:id')
  .put(protect, authorize('admin'), updateTopic)
  .delete(protect, authorize('admin'), deleteTopic);

// Users (Admin Only)
router.route('/users')
  .get(protect, authorize('admin'), getUsers);
router.route('/users/:id')
  .put(protect, authorize('admin'), updateUser)
  .delete(protect, authorize('admin'), deleteUser);

module.exports = router;
