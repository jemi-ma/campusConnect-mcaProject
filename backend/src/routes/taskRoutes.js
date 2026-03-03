import express from 'express';
import { validationResult } from 'express-validator';
import { requireAuth, requireRole, requireApproval } from '../middleware/auth.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { recommendTasksForStudent, recommendStudentsForTask } from '../services/matchingService.js';
import { notifyStudentsForNewTask } from '../services/notificationService.js';
import { taskValidation, searchValidation } from '../utils/validators.js';

const router = express.Router();

router.get('/all', requireAuth, requireRole(['admin']), async (req, res) => {
  const tasks = await Task.find().populate('faculty', 'name email department').sort({ createdAt: -1 });
  res.json(tasks);
});

router.get('/', requireAuth, searchValidation.query, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const match = req.query.match === 'true';
    const withScores = req.query.scores === 'true';
    const { q, difficulty, sort = 'recent', page = 1, limit = 10 } = req.query;
    
    let filter = { status: 'open' };
    
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { tags: { $in: [new RegExp(q, 'i')] } }
      ];
    }
    
    if (difficulty) {
      filter.difficulty = difficulty;
    }
    
    if (req.user.role === 'faculty') {
      filter.faculty = req.user._id;
    }

    let sortObj = { createdAt: -1 };
    if (sort === 'points') sortObj = { rewardPoints: -1 };
    else if (sort === 'deadline') sortObj = { deadline: 1 };
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const tasks = await Task.find(filter)
      .populate('faculty', 'name email department')
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Task.countDocuments(filter);
    
    if (match && req.user.role === 'student' && withScores) {
      const scored = recommendTasksForStudent(tasks, req.user.skills || []);
      const result = scored.map(({ task, matchPercentage }) => ({
        ...task.toObject(),
        matchPercentage
      }));
      return res.json({ data: result, total, page: parseInt(page), limit: parseInt(limit) });
    }
    
    res.json({ data: tasks, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tasks', error: err.message });
  }
});

router.get('/:id/recommended-students', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role === 'faculty' && task.faculty.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your task' });
  }

  const students = await User.find({ role: 'student' }).select('name email skills department');
  const recommended = recommendStudentsForTask(students, task.requiredSkills || []);
  
  const result = recommended.slice(0, 10).map(({ student, matchPercentage }) => ({
    ...student.toObject(),
    matchPercentage
  }));
  
  res.json(result);
});

// Faculty and admin can create tasks, but faculty must be approved
router.post('/', requireAuth, requireRole(['faculty', 'admin']), requireApproval, taskValidation.create, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    
    const { title, description, deadline, rewardPoints, requiredSkills = [], difficulty = 'medium', tags = [], maxStudents = 1, isTeamTask = false } = req.body;
    
    const task = await Task.create({
      title,
      description,
      deadline,
      rewardPoints,
      requiredSkills,
      difficulty,
      tags,
      maxStudents,
      isTeamTask,
      faculty: req.user._id,
      applications: []
    });

    await ActivityLog.create({
      user: req.user._id,
      action: `Created task: ${title}`,
      actionType: 'task_created',
      resourceId: task._id,
      resourceType: 'Task'
    });

    await notifyStudentsForNewTask(req.user._id, task._id, title, requiredSkills);

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Error creating task', error: err.message });
  }
});

router.put('/:id/status', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role === 'faculty' && task.faculty.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your task' });
  }
  const { status } = req.body;
  if (!['open', 'in_progress', 'completed', 'archived'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  task.status = status;
  await task.save();
  res.json(task);
});

router.put('/:id/assign-student', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role === 'faculty' && task.faculty.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your task' });
  }
  const { studentId } = req.body;
  if (!studentId) return res.status(400).json({ message: 'studentId required' });
  
  const student = await User.findById(studentId);
  if (!student || student.role !== 'student') {
    return res.status(404).json({ message: 'Student not found' });
  }
  
  task.assignedStudent = studentId;
  task.status = 'in_progress';
  await task.save();
  res.json(task);
});

router.put('/:id', requireAuth, requireRole(['faculty', 'admin']), taskValidation.idParam, taskValidation.update, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (req.user.role === 'faculty' && task.faculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your task' });
    }
    
    const fields = ['title', 'description', 'deadline', 'rewardPoints', 'requiredSkills', 'status', 'difficulty', 'tags', 'maxStudents'];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) task[f] = req.body[f];
    });
    
    await task.save();
    
    await ActivityLog.create({
      user: req.user._id,
      action: `Updated task: ${task.title}`,
      actionType: 'task_updated',
      resourceId: task._id,
      resourceType: 'Task'
    });
    
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Error updating task', error: err.message });
  }
});

router.delete('/:id', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role === 'faculty' && task.faculty.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your task' });
  }
  await task.deleteOne();
  res.json({ message: 'Deleted' });
});

export default router;

