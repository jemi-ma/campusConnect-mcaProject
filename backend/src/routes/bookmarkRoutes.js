import express from 'express';
import { param, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { Task } from '../models/Task.js';

const router = express.Router();

router.post('/:taskId', requireAuth, [
  param('taskId').isMongoId().withMessage('Invalid task ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const task = await Task.findById(req.params.taskId);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const user = await User.findById(req.user._id);
    const isBookmarked = user.bookmarkedTasks.includes(req.params.taskId);

    if (isBookmarked) {
      user.bookmarkedTasks = user.bookmarkedTasks.filter(id => !id.equals(req.params.taskId));
    } else {
      user.bookmarkedTasks.push(req.params.taskId);
    }

    await user.save();
    res.json({ message: isBookmarked ? 'Bookmark removed' : 'Bookmark added', bookmarked: !isBookmarked });
  } catch (err) {
    res.status(500).json({ message: 'Error toggling bookmark', error: err.message });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: 'bookmarkedTasks',
        populate: { path: 'faculty', select: 'name email' }
      });

    res.json(user.bookmarkedTasks);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching bookmarks', error: err.message });
  }
});

export default router;
