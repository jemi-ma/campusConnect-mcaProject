import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Feedback } from '../models/Feedback.js';
import { Task } from '../models/Task.js';
import { Contribution } from '../models/Contribution.js';
import { User } from '../models/User.js';
import { Application } from '../models/Application.js';

import { processTaskCompletion } from '../services/rewardService.js';

const router = express.Router();

// PLATFORM WORKFLOW: Faculty reviews work -> gives feedback & rating -> System awards points/badges/certificates
// Requirement: Automatic Portfolio Tracking & Reward System
router.post('/', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  try {
    const { task, student, rating, comments } = req.body;

    // 1. Validate task ownership for faculty
    const taskDoc = await Task.findById(task);
    if (!taskDoc) {
      return res.status(404).json({ message: 'Task not found' });
    }
    if (req.user.role === 'faculty' && taskDoc.faculty.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not your task' });
    }

    // 2. Create foundational feedback record
    const feedback = await Feedback.create({
      task,
      student,
      rating,
      comments,
      faculty: req.user._id
    });

    // 3. EXECUTE UNIFIED WORKFLOW: Award points, badges, certificates and update portfolio
    // This centralizes logic for Requirement 4 (auto portfolio update) and Requirement 5 (rewards)
    const { contribution, certificate } = await processTaskCompletion(
      student,
      taskDoc,
      req.user._id,
      rating,
      comments
    );

    // 4. Update application status to completed (Requirement: Completion phase)
    await Application.findOneAndUpdate(
      { task, student },
      { status: 'completed' }
    );

    // 5. Update task overall status if necessary
    // Logic: if it's a single-student task, mark task as completed
    if (taskDoc.maxStudents === 1) {
      taskDoc.status = 'completed';
      await taskDoc.save();
    }

    res.status(201).json({ feedback, contribution, certificate });
  } catch (err) {
    res.status(500).json({ message: 'Error in feedback/reward workflow', error: err.message });
  }
});

// Get feedback by student ID
router.get('/student/:id', requireAuth, async (req, res) => {
  const items = await Feedback.find({ student: req.params.id }).populate('task', 'title').populate('faculty', 'name');
  res.json(items);
});

// Faculty view all feedback they have given
router.get('/faculty/all', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ faculty: req.user._id })
      .populate('student', 'name email rollNumber department')
      .populate('task', 'title status')
      .sort({ createdAt: -1 });

    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching feedback', error: err.message });
  }
});

export default router;

