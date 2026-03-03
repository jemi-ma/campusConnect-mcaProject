import dotenv from 'dotenv';
// Load environment variables FIRST - must be before any other imports that use process.env
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import { initializeChatbot } from './services/chatbotService.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import contributionRoutes from './routes/contributionRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import ratingRoutes from './routes/ratingRoutes.js';
import bookmarkRoutes from './routes/bookmarkRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import skillsRoutes from './routes/skillsRoutes.js';
import achievementRoutes from './routes/achievementRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';

// Initialize chatbot service after dotenv loads
initializeChatbot();

const app = express();
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
import multer from 'multer';

app.use(express.json());
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name equivalent for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Global error handling middleware for multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large. Maximum 5MB allowed.' });
    } else if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({ error: 'Unexpected field name for file upload.' });
    } else {
      return res.status(400).json({ error: err.message });
    }
  }
  next(err);
});

app.get('/', (_req, res) => {
  res.json({ message: 'CampusConnect API running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/contributions', contributionRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/leaderboards', leaderboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/payments', paymentRoutes);


app.use((req, res) => {
  res.status(404).json({ message: 'Not found' });
});

const port = process.env.PORT || 5000;
connectDB(process.env.MONGO_URI).then(() => {
  // Only listen on a port if not running in Vercel's serverless environment
  if (!process.env.VERCEL) {
    app.listen(port, () => console.log(`API listening on ${port}`));
  }
}).catch(console.error);

export default app;

