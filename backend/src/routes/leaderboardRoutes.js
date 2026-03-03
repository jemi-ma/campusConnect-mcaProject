import express from 'express';
import { query, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = express.Router();

router.get('/campus/global', requireAuth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const leaderboard = await User.find({ role: 'student' })
      .select('name email points badges currentStreak longestStreak rating')
      .sort({ points: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments({ role: 'student' });

    const result = leaderboard.map((user, index) => ({
      rank: skip + index + 1,
      name: user.name,
      email: user.email,
      points: user.points,
      badges: user.badges.length,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      rating: user.rating
    }));

    res.json({ data: result, total, page, limit });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching leaderboard', error: err.message });
  }
});

router.get('/department/:department', requireAuth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const leaderboard = await User.find({ role: 'student', department: req.params.department })
      .select('name email points badges currentStreak longestStreak rating')
      .sort({ points: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments({ role: 'student', department: req.params.department });

    const result = leaderboard.map((user, index) => ({
      rank: skip + index + 1,
      name: user.name,
      email: user.email,
      points: user.points,
      badges: user.badges.length,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      rating: user.rating
    }));

    res.json({ data: result, total, page, limit });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching leaderboard', error: err.message });
  }
});

router.get('/skills/:skill', requireAuth, [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const leaderboard = await User.find({
      role: 'student',
      'skills.name': req.params.skill
    })
      .select('name email points badges rating skills')
      .sort({ points: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments({
      role: 'student',
      'skills.name': req.params.skill
    });

    const result = leaderboard.map((user, index) => ({
      rank: skip + index + 1,
      name: user.name,
      email: user.email,
      points: user.points,
      badges: user.badges.length,
      skillLevel: user.skills.find(s => s.name === req.params.skill)?.level || 'beginner',
      rating: user.rating
    }));

    res.json({ data: result, total, page, limit });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching leaderboard', error: err.message });
  }
});

export default router;
