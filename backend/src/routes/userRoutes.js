import express from 'express';
import { validationResult } from 'express-validator';
import { requireAuth, requireRole, preventAdminProfileEdit } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { userValidation } from '../utils/validators.js';

const router = express.Router();

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user._id).select('-passwordHash');
  res.json(user);
});

router.get('/students', requireAuth, requireRole(['admin', 'faculty']), async (req, res) => {
  const students = await User.find({ role: 'student' }).select('_id name email rollNumber department year phoneNumber cgpa points').sort({ name: 1 });
  res.json(students);
});

router.get('/all', requireAuth, requireRole(['admin']), async (req, res) => {
  const users = await User.find().select('-passwordHash').sort({ role: 1, name: 1 });
  res.json(users);
});

// Update user profile (supports both student and faculty profile fields)
// Admin accounts are prevented from updating profiles
router.put('/me', requireAuth, preventAdminProfileEdit, userValidation.update, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Define allowed fields based on user role
    const commonFields = ['name', 'department', 'phoneNumber', 'bio', 'avatar'];
    const studentFields = ['year', 'enrollmentYear', 'cgpa', 'skills', 'interests', 'portfolio', 'github', 'linkedin'];
    const facultyFields = ['designation', 'yearsOfExperience', 'areasOfExpertise', 'officeHours', 'professionalBio'];
    
    let allowedFields = [...commonFields];
    if (req.user.role === 'student') {
      allowedFields = [...allowedFields, ...studentFields];
    } else if (req.user.role === 'faculty') {
      allowedFields = [...allowedFields, ...facultyFields];
    }
    
    // Build updates object from request body
    const updates = allowedFields.reduce((acc, key) => {
      if (req.body[key] !== undefined) acc[key] = req.body[key];
      return acc;
    }, {});
    
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select('-passwordHash');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Error updating profile', error: err.message });
  }
});

export default router;

