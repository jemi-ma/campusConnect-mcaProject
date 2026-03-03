import express from 'express';
import { body, param, validationResult } from 'express-validator';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Certificate } from '../models/Certificate.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';

const router = express.Router();

router.post('/', requireAuth, requireRole(['faculty', 'admin']), [
  body('studentId').isMongoId().withMessage('Invalid student ID'),
  body('taskId').isMongoId().withMessage('Invalid task ID'),
  body('skills').optional().isArray().withMessage('Skills must be an array'),
  body('completionDate').isISO8601().withMessage('Invalid completion date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { studentId, taskId, skills = [], completionDate } = req.body;

    const student = await User.findById(studentId);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const certificateUrl = `https://campusconnect.local/certs/${studentId}_${taskId}_${Date.now()}`;

    const certificate = await Certificate.create({
      student: studentId,
      task: taskId,
      issuedBy: req.user._id,
      certificateUrl,
      skills,
      completionDate
    }).populate('student', 'name email')
      .populate('task', 'title')
      .populate('issuedBy', 'name');

    res.status(201).json(certificate);
  } catch (err) {
    res.status(500).json({ message: 'Error creating certificate', error: err.message });
  }
});

router.get('/:studentId', requireAuth, [
  param('studentId').isMongoId().withMessage('Invalid student ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const certificates = await Certificate.find({ student: req.params.studentId })
      .populate('task', 'title description')
      .populate('issuedBy', 'name department')
      .sort({ completionDate: -1 });

    res.json(certificates);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching certificates', error: err.message });
  }
});

export default router;
