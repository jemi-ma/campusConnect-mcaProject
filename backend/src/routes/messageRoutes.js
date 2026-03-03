import express from 'express';
import { body, validationResult, param } from 'express-validator';
import { requireAuth } from '../middleware/auth.js';
import { Message } from '../models/Message.js';
import { User } from '../models/User.js';

const router = express.Router();

router.post('/:receiverId', requireAuth, [
  param('receiverId').isMongoId().withMessage('Invalid receiver ID'),
  body('content')
    .trim()
    .notEmpty().withMessage('Message content is required')
    .isLength({ min: 1, max: 1000 }).withMessage('Message must be between 1 and 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const receiver = await User.findById(req.params.receiverId);
    if (!receiver) return res.status(404).json({ message: 'Receiver not found' });

    const message = await Message.create({
      sender: req.user._id,
      receiver: req.params.receiverId,
      content: req.body.content,
      taskId: req.body.taskId
    }).populate('sender', 'name avatar').populate('receiver', 'name avatar');

    res.status(201).json(message);
  } catch (err) {
    res.status(500).json({ message: 'Error sending message', error: err.message });
  }
});

router.get('/conversations', requireAuth, async (req, res) => {
  try {
    const messages = await Message.find({
      $or: [{ sender: req.user._id }, { receiver: req.user._id }]
    })
    .populate('sender', 'name avatar')
    .populate('receiver', 'name avatar')
    .sort({ createdAt: -1 });

    const conversations = new Map();
    messages.forEach(msg => {
      const partnerId = msg.sender._id.equals(req.user._id) ? msg.receiver._id : msg.sender._id;
      const key = partnerId.toString();
      if (!conversations.has(key)) {
        conversations.set(key, {
          partnerId,
          partnerName: msg.sender._id.equals(req.user._id) ? msg.receiver.name : msg.sender.name,
          partnerAvatar: msg.sender._id.equals(req.user._id) ? msg.receiver.avatar : msg.sender.avatar,
          lastMessage: msg.content,
          lastMessageAt: msg.createdAt,
          unread: 0
        });
      }
      if (!msg.isRead && msg.receiver._id.equals(req.user._id)) {
        conversations.get(key).unread += 1;
      }
    });

    res.json(Array.from(conversations.values()).sort((a, b) => b.lastMessageAt - a.lastMessageAt));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching conversations', error: err.message });
  }
});

router.get('/:userId', requireAuth, [
  param('userId').isMongoId().withMessage('Invalid user ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, receiver: req.params.userId },
        { sender: req.params.userId, receiver: req.user._id }
      ]
    })
    .populate('sender', 'name avatar')
    .populate('receiver', 'name avatar')
    .sort({ createdAt: 1 });

    await Message.updateMany(
      { sender: req.params.userId, receiver: req.user._id },
      { isRead: true }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching messages', error: err.message });
  }
});

router.put('/:id/read', requireAuth, [
  param('id').isMongoId().withMessage('Invalid message ID')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const message = await Message.findById(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    if (!message.receiver.equals(req.user._id)) {
      return res.status(403).json({ message: 'Not your message' });
    }

    message.isRead = true;
    await message.save();
    res.json(message);
  } catch (err) {
    res.status(500).json({ message: 'Error updating message', error: err.message });
  }
});

export default router;
