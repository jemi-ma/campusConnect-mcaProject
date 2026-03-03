import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Application } from '../models/Application.js';

const router = express.Router();

router.get('/student/dashboard', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    const completedTasks = await Task.countDocuments({
      assignedStudent: req.user._id,
      status: 'completed'
    });

    const inProgressTasks = await Task.countDocuments({
      assignedStudent: req.user._id,
      status: 'in_progress'
    });

    const appliedTasks = await Application.countDocuments({ student: req.user._id });

    const activityLogs = await ActivityLog.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      totalPoints: user.points,
      totalBadges: user.badges.length,
      completedTasks,
      inProgressTasks,
      appliedTasks,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      rating: user.rating,
      ratingCount: user.ratingCount,
      recentActivity: activityLogs
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching student analytics', error: err.message });
  }
});

router.get('/faculty/dashboard', requireAuth, requireRole(['faculty']), async (req, res) => {
  try {
    const tasksCreated = await Task.countDocuments({ faculty: req.user._id });
    
    const tasksCompleted = await Task.countDocuments({
      faculty: req.user._id,
      status: 'completed'
    });

    const openTasks = await Task.countDocuments({
      faculty: req.user._id,
      status: 'open'
    });

    const applications = await Application.countDocuments({
      task: { $in: await Task.find({ faculty: req.user._id }).select('_id') }
    });

    const avgRewardPoints = await Task.aggregate([
      { $match: { faculty: req.user._id } },
      { $group: { _id: null, avgPoints: { $avg: '$rewardPoints' } } }
    ]);

    const taskDifficulty = await Task.aggregate([
      { $match: { faculty: req.user._id } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ]);

    res.json({
      tasksCreated,
      tasksCompleted,
      openTasks,
      applications,
      avgRewardPoints: avgRewardPoints[0]?.avgPoints || 0,
      taskDifficulty: Object.fromEntries(taskDifficulty.map(d => [d._id, d.count]))
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching faculty analytics', error: err.message });
  }
});

router.get('/admin/ecosystem', requireAuth, requireRole(['admin']), async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalFaculty = await User.countDocuments({ role: 'faculty', isApproved: true });
    const pendingFaculty = await User.countDocuments({ role: 'faculty', isApproved: false });

    const totalTasks = await Task.countDocuments();
    const completedTasks = await Task.countDocuments({ status: 'completed' });
    const openTasks = await Task.countDocuments({ status: 'open' });

    const totalPoints = await User.aggregate([
      { $group: { _id: null, totalPoints: { $sum: '$points' } } }
    ]);

    const avgStudentRating = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } }
    ]);

    res.json({
      users: {
        students: totalStudents,
        faculty: totalFaculty,
        pendingFaculty
      },
      tasks: {
        total: totalTasks,
        completed: completedTasks,
        open: openTasks,
        completionRate: totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(2) : 0
      },
      ecosystem: {
        totalPointsAwarded: totalPoints[0]?.totalPoints || 0,
        avgStudentRating: avgStudentRating[0]?.avgRating || 0
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching ecosystem analytics', error: err.message });
  }
});

export default router;
