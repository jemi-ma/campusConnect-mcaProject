import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Contribution } from '../models/Contribution.js';
import { User } from '../models/User.js';
import { Badge } from '../models/Badge.js';
import { notifyRewardAwarded, notifyBadgeAwarded } from '../services/notificationService.js';

const router = express.Router();

router.get('/me', requireAuth, requireRole(['student']), async (req, res) => {
  const items = await Contribution.find({ student: req.user._id }).populate('task verifiedBy', 'title name');
  res.json(items);
});

router.get('/all', requireAuth, requireRole(['admin']), async (req, res) => {
  const items = await Contribution.find().populate('student task verifiedBy', 'name title');
  res.json(items);
});

// Manual Award Route (for Faculty/Admin)
// Logic: Directly triggers the reward workflow (points + badges + certificates + portfolio)
router.post('/award', requireAuth, requireRole(['faculty', 'admin']), async (req, res) => {
  try {
    const { studentId, taskId } = req.body;

    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // EXECUTE UNIFIED WORKFLOW: Award points, badges, certificates and update portfolio
    const result = await processTaskCompletion(
      studentId,
      task,
      req.user._id,
      5, // Default rating for manual awards
      'Directly awarded by faculty'
    );

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ message: 'Error awarding contribution', error: err.message });
  }
});

// Leaderboard
router.get('/leaderboard', requireAuth, async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;
  const leaderboard = await User.find({ role: 'student' })
    .select('name email points badges')
    .sort({ points: -1 })
    .limit(limit);

  res.json(leaderboard);
});

// Admin set badges based on points
router.get('/badges', requireAuth, async (req, res) => {
  const badges = await Badge.find().sort({ minPoints: 1 });
  res.json(badges);
});

router.post('/badges', requireAuth, requireRole(['admin']), async (req, res) => {
  const badge = await Badge.create(req.body);
  res.status(201).json(badge);
});

export default router;

