import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';

const router = express.Router();

// Get user skills
router.get('/:userId', requireAuth, async (req, res) => {
  try {
    // Ensure user can only access their own skills or is admin
    if (req.user._id.toString() !== req.params.userId && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const user = await User.findById(req.params.userId).select('skills');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ skills: user.skills || [] });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching skills', error: err.message });
  }
});

// Add a new skill to user
router.post('/', requireAuth, async (req, res) => {
  try {
    const { name, level = 'beginner', category = '' } = req.body;

    // Validate required fields
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ message: 'Skill name is required' });
    }

    // Validate level
    const validLevels = ['beginner', 'intermediate', 'advanced'];
    if (level && !validLevels.includes(level.toLowerCase())) {
      return res.status(400).json({ message: 'Invalid skill level' });
    }

    // Find the user and update their skills
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if skill already exists
    const existingSkillIndex = user.skills.findIndex(skill => 
      skill.name.toLowerCase() === name.toLowerCase()
    );

    if (existingSkillIndex >= 0) {
      // Update existing skill
      user.skills[existingSkillIndex].level = level.toLowerCase();
      user.skills[existingSkillIndex].category = category;
    } else {
      // Add new skill
      user.skills.push({
        name: name.trim(),
        level: level.toLowerCase(),
        category: category
      });
    }

    await user.save();
    
    const updatedUser = await User.findById(req.user._id).select('skills');
    res.json({ skills: updatedUser.skills || [] });
  } catch (err) {
    res.status(500).json({ message: 'Error adding skill', error: err.message });
  }
});

// Update a skill
router.put('/:skillId', requireAuth, async (req, res) => {
  try {
    const { level, category } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const skillIndex = user.skills.findIndex(skill => 
      skill._id.toString() === req.params.skillId
    );

    if (skillIndex === -1) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    if (level) {
      const validLevels = ['beginner', 'intermediate', 'advanced'];
      if (!validLevels.includes(level.toLowerCase())) {
        return res.status(400).json({ message: 'Invalid skill level' });
      }
      user.skills[skillIndex].level = level.toLowerCase();
    }

    if (category !== undefined) {
      user.skills[skillIndex].category = category;
    }

    await user.save();
    
    const updatedUser = await User.findById(req.user._id).select('skills');
    res.json({ skills: updatedUser.skills || [] });
  } catch (err) {
    res.status(500).json({ message: 'Error updating skill', error: err.message });
  }
});

// Delete a skill
router.delete('/:skillId', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const skillIndex = user.skills.findIndex(skill => 
      skill._id.toString() === req.params.skillId
    );

    if (skillIndex === -1) {
      return res.status(404).json({ message: 'Skill not found' });
    }

    user.skills.splice(skillIndex, 1);
    await user.save();

    const updatedUser = await User.findById(req.user._id).select('skills');
    res.json({ skills: updatedUser.skills || [], message: 'Skill deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting skill', error: err.message });
  }
});

export default router;