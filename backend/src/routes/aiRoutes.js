import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { getAdvancedTaskRecommendations, getPeerSimilarityScore } from '../services/mlRecommendationEngine.js';
import { processChatMessage } from '../services/chatbotService.js';

const router = express.Router();

router.use(requireAuth);

router.get('/recommendations', async (req, res) => {
  try {
    const recommendations = await getAdvancedTaskRecommendations(req.user);
    res.json(recommendations);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching recommendations' });
  }
});

router.post('/chat', async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ message: 'Message required' });
    }

    // Get user context for better responses
    const userContext = {
      name: req.user.name,
      skills: req.user.skills || [],
      role: req.user.role
    };

    const response = await processChatMessage(req.user._id, message, userContext);
    res.json({ response });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ message: 'Error processing chat' });
  }
});

router.get('/peer-comparison/:peerId', async (req, res) => {
  try {
    const similarity = await getPeerSimilarityScore(req.user._id, req.params.peerId);
    res.json(similarity);
  } catch (err) {
    res.status(500).json({ message: 'Error comparing peers' });
  }
});

export default router;
