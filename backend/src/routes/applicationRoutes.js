import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Application } from '../models/Application.js';
import { Task } from '../models/Task.js';
import { notifyStudentApplicationStatus, notifyStudentTaskAssignment } from '../services/notificationService.js';

const router = express.Router();

// Student apply
router.post('/:taskId/apply', requireAuth, requireRole(['student']), async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  try {
    const app = await Application.create({ task: task._id, student: req.user._id, status: 'applied' });
    
    // Add application to task's applications array
    task.applications.push(app._id);
    await task.save();
    
    res.status(201).json(app);
  } catch (err) {
    return res.status(400).json({ message: 'Already applied or invalid', error: err.message });
  }
});

// Faculty view applications for a task
router.get('/task/:taskId', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  const task = await Task.findById(req.params.taskId);
  if (!task) return res.status(404).json({ message: 'Task not found' });
  if (req.user.role === 'faculty' && task.faculty.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your task' });
  }
  const apps = await Application.find({ task: task._id }).populate('student', 'name email skills');
  res.json(apps);
});

// Update status (faculty/admin)
router.put('/:id/status', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  const { status } = req.body;
  const app = await Application.findById(req.params.id).populate('task');
  if (!app) return res.status(404).json({ message: 'Application not found' });
  if (req.user.role === 'faculty' && app.task.faculty.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not your task' });
  }
  // PLATFORM WORKFLOW: Faculty reviews applications -> selects student
  // Requirement: Role-based access and task management
  app.status = status;
  await app.save();

  // Lifecycle Event Notification: Triggered on status change
  await notifyStudentApplicationStatus(app.student, app.task.title, status);

  if (status === 'selected') {
    // Lifecycle Event Notification: Triggered on task assignment
    await notifyStudentTaskAssignment(app.student, app.task.title);
  }

  res.json(app);
});

// Student view own applications
router.get('/me', requireAuth, requireRole(['student']), async (req, res) => {
  const apps = await Application.find({ student: req.user._id }).populate('task');
  res.json(apps);
});

// Faculty view all applications for their tasks
router.get('/faculty/all', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  try {
    // Find all tasks created by this faculty
    const tasks = await Task.find({ faculty: req.user._id }).select('_id');
    const taskIds = tasks.map(t => t._id);

    // Find all applications for these tasks
    const apps = await Application.find({ task: { $in: taskIds } })
      .populate('student', 'name email skills department rollNumber')
      .populate('task', 'title status deadline')
      .sort({ createdAt: -1 });

    res.json(apps);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching applications', error: err.message });
  }
});

export default router;

