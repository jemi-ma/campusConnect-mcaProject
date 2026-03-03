import express from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { Task } from '../models/Task.js';
import { Contribution } from '../models/Contribution.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { Application } from '../models/Application.js';
import bcrypt from 'bcryptjs';

const router = express.Router();

router.use(requireAuth, requireRole(['admin']));

router.get('/stats', async (req, res) => {
  try {
    const [users, tasks, contributions, pendingFaculty, recentLogs] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Contribution.countDocuments(),
      User.countDocuments({ role: 'faculty', isApproved: false }),
      ActivityLog.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name role')
    ]);
    
    res.json({ 
      users, 
      tasks, 
      contributions, 
      pendingFaculty,
      recentActivity: recentLogs
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats', error: err.message });
  }
});

router.get('/users', async (req, res) => {
  const users = await User.find().select('-passwordHash');
  res.json(users);
});

router.delete('/users/:id', async (req, res) => {
  await User.deleteOne({ _id: req.params.id });
  res.json({ message: 'User deleted' });
});

// Get pending faculty accounts (awaiting approval)
router.get('/faculty/pending', async (req, res) => {
  const pending = await User.find({ role: 'faculty', isApproved: false }).select('-passwordHash').sort({ createdAt: -1 });
  res.json(pending);
});

// Approve faculty account
router.post('/faculty/:id/approve', async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true }).select('-passwordHash');
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role !== 'faculty') return res.status(400).json({ message: 'User is not a faculty member' });
  res.json(user);
});

// Reject/delete faculty account
router.post('/faculty/:id/reject', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role !== 'faculty') return res.status(400).json({ message: 'User is not a faculty member' });
  await User.deleteOne({ _id: req.params.id });
  res.json({ message: 'Faculty account rejected and deleted' });
});

router.delete('/faculty/:id', async (req, res) => {
  await User.deleteOne({ _id: req.params.id, role: 'faculty' });
  res.json({ message: 'Deleted' });
});

// Get all activity logs with pagination and filtering
router.get('/activity-logs', async (req, res) => {
  try {
    const { page = 1, limit = 20, actionType, userId, startDate, endDate } = req.query;
    
    let filter = {};
    
    if (actionType) {
      filter.actionType = actionType;
    }
    
    if (userId) {
      filter.user = userId;
    }
    
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .populate('user', 'name email role')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      ActivityLog.countDocuments(filter)
    ]);
    
    res.json({ 
      data: logs, 
      total, 
      page: parseInt(page), 
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching activity logs', error: err.message });
  }
});

// ADMIN MANAGEMENT ROUTES

// Get all admins
router.get('/admins', async (req, res) => {
  try {
    const admins = await User.find({ role: 'admin' }).select('-passwordHash').sort({ createdAt: -1 });
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching admins', error: err.message });
  }
});

// Create new admin
router.post('/admins', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email, role: 'admin' });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin with this email already exists' });
    }
    
    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    
    // Create admin user
    const admin = new User({
      name,
      email,
      passwordHash: hashedPassword,
      role: 'admin',
      department: 'Administration',
      isApproved: true,
      isActive: true
    });
    
    await admin.save();
    
    // Remove password hash from response
    const adminResponse = admin.toObject();
    delete adminResponse.passwordHash;
    
    res.status(201).json(adminResponse);
  } catch (err) {
    res.status(500).json({ message: 'Error creating admin', error: err.message });
  }
});

// Update admin
router.put('/admins/:id', async (req, res) => {
  try {
    const { name, email, department, isActive } = req.body;
    
    const updateData = {};
    if (name) updateData.name = name;
    if (email) updateData.email = email;
    if (department) updateData.department = department;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    const admin = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-passwordHash');
    
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: 'Error updating admin', error: err.message });
  }
});

// Delete admin
router.delete('/admins/:id', async (req, res) => {
  try {
    // Prevent deletion of self
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own admin account' });
    }
    
    const admin = await User.findOneAndDelete({ _id: req.params.id, role: 'admin' });
    
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    
    res.json({ message: 'Admin deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting admin', error: err.message });
  }
});

// Reset admin password
router.post('/admins/:id/reset-password', async (req, res) => {
  try {
    const { newPassword } = req.body;
    
    if (!newPassword) {
      return res.status(400).json({ message: 'New password is required' });
    }
    
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    
    const admin = await User.findByIdAndUpdate(
      req.params.id,
      { passwordHash: hashedPassword },
      { new: true }
    ).select('-passwordHash');
    
    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }
    
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error resetting password', error: err.message });
  }
});

// Advanced admin statistics
router.get('/advanced-stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalStudents,
      totalFaculty,
      totalAdmins,
      activeUsers,
      inactiveUsers,
      pendingFaculty,
      totalTasks,
      openTasks,
      completedTasks,
      rejectedTasks,
      totalApplications,
      pendingApplications,
      acceptedApplications,
      rejectedApplications
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'faculty' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      User.countDocuments({ role: 'faculty', isApproved: false }),
      Task.countDocuments(),
      Task.countDocuments({ status: 'open' }),
      Task.countDocuments({ status: 'completed' }),
      Task.countDocuments({ status: 'rejected' }),
      Application.countDocuments(),
      Application.countDocuments({ status: 'pending' }),
      Application.countDocuments({ status: 'accepted' }),
      Application.countDocuments({ status: 'rejected' })
    ]);
    
    res.json({
      userStats: {
        total: totalUsers,
        students: totalStudents,
        faculty: totalFaculty,
        admins: totalAdmins,
        active: activeUsers,
        inactive: inactiveUsers,
        pendingFaculty: pendingFaculty
      },
      taskStats: {
        total: totalTasks,
        open: openTasks,
        completed: completedTasks,
        rejected: rejectedTasks
      },
      applicationStats: {
        total: totalApplications,
        pending: pendingApplications,
        accepted: acceptedApplications,
        rejected: rejectedApplications
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching advanced stats', error: err.message });
  }
});

// Task Management

// Get all tasks with filtering and pagination
router.get('/tasks', async (req, res) => {
  try {
    const { page = 1, limit = 20, status, facultyId, search } = req.query;
    
    let filter = {};
    
    if (status) {
      filter.status = status;
    }
    
    if (facultyId) {
      filter.faculty = facultyId;
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('faculty', 'name email')
        .populate('assignedTo', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Task.countDocuments(filter)
    ]);
    
    res.json({
      data: tasks,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tasks', error: err.message });
  }
});

// Update task status
router.put('/tasks/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    
    const validStatuses = ['open', 'in-progress', 'completed', 'rejected', 'archived'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('faculty', 'name email');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Error updating task status', error: err.message });
  }
});

// Delete task
router.delete('/tasks/:id', async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting task', error: err.message });
  }
});

// User Management

// Update user status
router.put('/users/:id/status', async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error updating user status', error: err.message });
  }
});

// Restore user
router.put('/users/:id/restore', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive: true },
      { new: true }
    ).select('-passwordHash');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error restoring user', error: err.message });
  }
});

// Get all categories
router.get('/categories', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a Categories collection
    // For now, returning sample categories
    const categories = [
      'Programming',
      'Design',
      'Marketing',
      'Research',
      'Writing',
      'Data Analysis',
      'Project Management'
    ];
    
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching categories', error: err.message });
  }
});

// Get system settings
router.get('/settings', async (req, res) => {
  try {
    // In a real implementation, this would fetch from a Settings collection
    // For now, returning sample settings
    const settings = {
      maxTaskLimit: 100,
      maxDailyTasks: 10,
      taskApprovalRequired: true,
      rewardMultiplier: 1.0,
      systemMaintenance: false
    };
    
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching settings', error: err.message });
  }
});

// Update system settings
router.put('/settings', async (req, res) => {
  try {
    // In a real implementation, this would update a Settings collection
    // For now, returning the updated settings
    const { settings } = req.body;
    
    // This is a simplified version - in production, you'd validate and save to DB
    res.json({ ...settings, updatedAt: new Date() });
  } catch (err) {
    res.status(500).json({ message: 'Error updating settings', error: err.message });
  }
});

// Get platform reports
router.get('/reports', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let matchFilter = { action: 'user.register' };
    if (startDate || endDate) {
      matchFilter.createdAt = {};
      if (startDate) matchFilter.createdAt.$gte = new Date(startDate);
      if (endDate) matchFilter.createdAt.$lte = new Date(endDate);
    }
    
    const matchFilterTask = { action: 'task.create' };
    if (startDate || endDate) {
      matchFilterTask.createdAt = {};
      if (startDate) matchFilterTask.createdAt.$gte = new Date(startDate);
      if (endDate) matchFilterTask.createdAt.$lte = new Date(endDate);
    }
    
    const matchFilterAll = {};
    if (startDate || endDate) {
      matchFilterAll.createdAt = {};
      if (startDate) matchFilterAll.createdAt.$gte = new Date(startDate);
      if (endDate) matchFilterAll.createdAt.$lte = new Date(endDate);
    }
    
    const [
      dailyUserRegistrations,
      dailyTaskCreations,
      dailyActivityLogs
    ] = await Promise.all([
      ActivityLog.aggregate([
        { $match: matchFilter },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }
      ]),
      ActivityLog.aggregate([
        { $match: matchFilterTask },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }
      ]),
      ActivityLog.aggregate([
        { $match: matchFilterAll },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }
      ])
    ]);
    
    res.json({
      dailyUserRegistrations,
      dailyTaskCreations,
      dailyActivityLogs
    });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching reports', error: err.message });
  }
});

export default router;

