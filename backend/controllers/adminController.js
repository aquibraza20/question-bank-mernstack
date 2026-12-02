const Department = require('../models/Department');
const Subject = require('../models/Subject');
const Topic = require('../models/Topic');
const User = require('../models/User');

// --- Departments ---
exports.createDepartment = async (req, res) => {
  const { name, code } = req.body;
  try {
    const deptExists = await Department.findOne({ $or: [{ name }, { code }] });
    if (deptExists) {
      return res.status(400).json({ message: 'Department name or code already exists' });
    }
    const dept = await Department.create({ name, code });
    res.status(201).json(dept);
  } catch (error) {
    res.status(500).json({ message: 'Error creating department', error: error.message });
  }
};

exports.getDepartments = async (req, res) => {
  try {
    const depts = await Department.find({});
    res.json(depts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching departments', error: error.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    res.json(dept);
  } catch (error) {
    res.status(500).json({ message: 'Error updating department', error: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const dept = await Department.findById(req.params.id);
    if (!dept) return res.status(404).json({ message: 'Department not found' });
    await dept.deleteOne();
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting department', error: error.message });
  }
};

// --- Subjects ---
exports.createSubject = async (req, res) => {
  const { name, code, semester, department, credits } = req.body;
  try {
    const subExists = await Subject.findOne({ code });
    if (subExists) {
      return res.status(400).json({ message: 'Subject code already exists' });
    }
    const subject = await Subject.create({ name, code, semester, department, credits });
    const populated = await subject.populate('department');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating subject', error: error.message });
  }
};

exports.getSubjects = async (req, res) => {
  try {
    const filter = {};
    if (req.query.department) {
      filter.department = req.query.department;
    }
    const subjects = await Subject.find(filter).populate('department');
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching subjects', error: error.message });
  }
};

exports.updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('department');
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    res.json(subject);
  } catch (error) {
    res.status(500).json({ message: 'Error updating subject', error: error.message });
  }
};

exports.deleteSubject = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    if (!subject) return res.status(404).json({ message: 'Subject not found' });
    await subject.deleteOne();
    res.json({ message: 'Subject deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting subject', error: error.message });
  }
};

// --- Topics ---
exports.createTopic = async (req, res) => {
  const { name, subject } = req.body;
  try {
    const topicExists = await Topic.findOne({ name, subject });
    if (topicExists) {
      return res.status(400).json({ message: 'Topic already exists for this subject' });
    }
    const topic = await Topic.create({ name, subject });
    const populated = await topic.populate('subject');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Error creating topic', error: error.message });
  }
};

exports.getTopics = async (req, res) => {
  try {
    const filter = {};
    if (req.query.subject) {
      filter.subject = req.query.subject;
    }
    const topics = await Topic.find(filter).populate({
      path: 'subject',
      populate: { path: 'department' }
    });
    res.json(topics);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching topics', error: error.message });
  }
};

exports.updateTopic = async (req, res) => {
  try {
    const topic = await Topic.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('subject');
    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    res.json(topic);
  } catch (error) {
    res.status(500).json({ message: 'Error updating topic', error: error.message });
  }
};

exports.deleteTopic = async (req, res) => {
  try {
    const topic = await Topic.findById(req.params.id);
    if (!topic) return res.status(404).json({ message: 'Topic not found' });
    await topic.deleteOne();
    res.json({ message: 'Topic deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting topic', error: error.message });
  }
};

// --- Users (Admin Panel) ---
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password').populate('department');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  const { role, department, designation, name, password } = req.body;
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (role) user.role = role;
    if (name) user.name = name;
    if (designation !== undefined) user.designation = designation;
    if (department !== undefined) user.department = department || null;
    if (password && password.length >= 6) user.password = password;

    await user.save();
    const updatedUser = await User.findById(user._id).select('-password').populate('department');
    res.json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
};
