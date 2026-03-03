import express from 'express';
import multer from 'multer';
import path from 'path';
import { body, param, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { Achievement } from '../models/Achievement.js';
import { User } from '../models/User.js';

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/achievements/'); // Make sure this directory exists
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, req.user._id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept documents and images
  if (file.mimetype.startsWith('image/') || 
      file.mimetype === 'application/pdf' || 
      file.mimetype === 'application/msword' ||
      file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, PDFs, and Word documents are allowed.'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
}).single('document');

const router = express.Router();

// Create a new achievement
router.post('/', requireAuth, upload, [
  body('title').notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Valid date is required')
], async (req, res) => {
  try {
    // Check for multer errors
    if (req.fileValidationError) {
      return res.status(400).json({ error: req.fileValidationError });
    }
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, description, issuer, date } = req.body;
    let documentUrl = null;
    
    // Handle uploaded file
    if (req.file) {
      documentUrl = `/uploads/achievements/${req.file.filename}`;
    }
    
    // Validate that the user exists
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const achievement = await Achievement.create({
      userId: req.user._id,
      title,
      description,
      issuer,
      date,
      documentUrl
    });

    res.status(201).json(achievement);
  } catch (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large. Maximum 5MB allowed.' });
    }
    res.status(500).json({ message: 'Error creating achievement', error: err.message });
  }
});

// Get achievements for a user
router.get('/:userId', requireAuth, [
  param('userId').isMongoId().withMessage('Invalid user ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    // Check if user is accessing their own achievements or is an admin
    if (req.user._id.toString() !== req.params.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const achievements = await Achievement.find({ userId: req.params.userId })
      .sort({ date: -1 });

    res.json({ achievements });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching achievements', error: err.message });
  }
});

// Update an achievement
router.put('/:id', requireAuth, upload, [
  param('id').isMongoId().withMessage('Invalid achievement ID'),
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('date').optional().isISO8601().withMessage('Valid date is required')
], async (req, res) => {
  try {
    // Check for multer errors
    if (req.fileValidationError) {
      return res.status(400).json({ error: req.fileValidationError });
    }
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, description, issuer, date } = req.body;
    let updateData = { title, description, issuer, date };
    
    // Handle uploaded file
    if (req.file) {
      updateData.documentUrl = `/uploads/achievements/${req.file.filename}`;
    }

    const achievement = await Achievement.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      updateData,
      { new: true }
    );

    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    res.json(achievement);
  } catch (err) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large. Maximum 5MB allowed.' });
    }
    res.status(500).json({ message: 'Error updating achievement', error: err.message });
  }
});

// Delete an achievement
router.delete('/:id', requireAuth, [
  param('id').isMongoId().withMessage('Invalid achievement ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const achievement = await Achievement.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!achievement) {
      return res.status(404).json({ message: 'Achievement not found' });
    }

    res.json({ message: 'Achievement deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting achievement', error: err.message });
  }
});

export default router;