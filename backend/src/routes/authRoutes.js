import express from 'express';
import bcrypt from 'bcryptjs';
import { validationResult } from 'express-validator';
import { User } from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { signToken } from '../utils/tokens.js';
import { authValidation } from '../utils/validators.js';
import { verifyIdToken } from '../config/firebase.js';

const router = express.Router();

router.post('/register', authValidation.register, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract only the minimal required fields based on role
    const { name, email, password, role, department } = req.body;

    // Check if email already exists
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(password, 10);

    // Students are auto-approved, faculty need admin approval
    const isApproved = role === 'student' ? true : false;

    // Build user object with role-specific fields
    const userData = {
      name,
      email,
      passwordHash,
      role,
      department,
      isApproved
    };

    // Add role-specific required fields
    if (role === 'student') {
      userData.rollNumber = req.body.rollNumber;
      userData.course = req.body.course;
    } else if (role === 'faculty') {
      userData.facultyId = req.body.facultyId;
    }

    const user = await User.create(userData);

    await ActivityLog.create({
      user: user._id,
      action: 'User registered',
      actionType: 'account_created'
    });

    const token = signToken({ id: user._id, role: user.role });
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, isApproved: user.isApproved }
    });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
});

router.post('/login', authValidation.login, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    if (user.role === 'faculty' && !user.isApproved) {
      return res.status(403).json({ message: 'Faculty account pending admin approval' });
    }

    await ActivityLog.create({
      user: user._id,
      action: 'User logged in',
      actionType: 'login'
    });

    const token = signToken({ id: user._id, role: user.role });
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role, isApproved: user.isApproved }
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// Google Sign-In endpoint
router.post('/google', async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ message: 'ID token is required' });
    }

    // Verify the Firebase ID token
    let decodedToken;
    try {
      decodedToken = await verifyIdToken(idToken);
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    const { email, name, picture } = decodedToken;

    if (!email) {
      return res.status(400).json({ message: 'Email not found in token' });
    }

    // Check if user already exists
    let user = await User.findOne({ email });

    if (user) {
      // Existing user - log them in
      await ActivityLog.create({
        user: user._id,
        action: 'User logged in via Google',
        actionType: 'login'
      });

      const token = signToken({ id: user._id, role: user.role });
      return res.json({
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          isApproved: user.isApproved
        }
      });
    }

    // New user - create account
    // Default role for Google sign-in is 'student' (auto-approved)
    // Users can update their profile later if needed
    const newUser = await User.create({
      name: name || email.split('@')[0],
      email,
      passwordHash: await bcrypt.hash(Math.random().toString(36), 10), // Random password (won't be used)
      role: 'student', // Default role
      isApproved: true, // Auto-approve Google sign-ins
      department: 'General', // Default department
      rollNumber: `GOOGLE-${Date.now()}`, // Temporary roll number
      course: 'Not specified' // Default course
    });

    await ActivityLog.create({
      user: newUser._id,
      action: 'User registered via Google',
      actionType: 'account_created'
    });

    const token = signToken({ id: newUser._id, role: newUser.role });
    res.status(201).json({
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        isApproved: newUser.isApproved
      }
    });
  } catch (err) {
    console.error('Google sign-in error:', err);
    res.status(500).json({ message: 'Google sign-in failed', error: err.message });
  }
});

export default router;

