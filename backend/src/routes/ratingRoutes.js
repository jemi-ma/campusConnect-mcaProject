import express from 'express';
import { body, validationResult, param } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { Rating } from '../models/Rating.js';
import { User } from '../models/User.js';

const router = express.Router();

router.post('/:rateeId', requireAuth, [
  param('rateeId').isMongoId().withMessage('Invalid user ID'),
  body('taskId').optional().isMongoId().withMessage('Invalid task ID'),
  body('score')
    .notEmpty().withMessage('Score is required')
    .isInt({ min: 1, max: 5 }).withMessage('Score must be between 1 and 5'),
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Comment must not exceed 500 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const ratee = await User.findById(req.params.rateeId);
    if (!ratee) return res.status(404).json({ message: 'User not found' });

    const existingRating = await Rating.findOne({
      rater: req.user._id,
      ratee: req.params.rateeId,
      taskId: req.body.taskId
    });

    let rating;
    if (existingRating) {
      existingRating.score = req.body.score;
      existingRating.comment = req.body.comment;
      rating = await existingRating.save();
    } else {
      rating = await Rating.create({
        rater: req.user._id,
        ratee: req.params.rateeId,
        taskId: req.body.taskId,
        score: req.body.score,
        comment: req.body.comment,
        raterRole: req.user.role
      });
    }

    const allRatings = await Rating.find({ ratee: req.params.rateeId });
    const avgScore = allRatings.reduce((sum, r) => sum + r.score, 0) / allRatings.length;
    
    await User.findByIdAndUpdate(req.params.rateeId, {
      rating: avgScore,
      ratingCount: allRatings.length
    });

    res.status(201).json(rating);
  } catch (err) {
    res.status(500).json({ message: 'Error creating rating', error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const ratings = await Rating.find({ ratee: req.user._id })
      .populate('rater', 'name avatar role')
      .populate('taskId', 'title')
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching ratings', error: err.message });
  }
});

router.get('/:userId', [
  param('userId').isMongoId().withMessage('Invalid user ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const ratings = await Rating.find({ ratee: req.params.userId })
      .populate('rater', 'name avatar role')
      .populate('taskId', 'title')
      .sort({ createdAt: -1 });

    res.json(ratings);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching ratings', error: err.message });
  }
});

export default router;
