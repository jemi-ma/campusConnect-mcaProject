import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    actionType: { 
      type: String,
      enum: ['account_created', 'login', 'task_created', 'task_applied', 'task_completed', 'task_updated', 'feedback_given', 'points_earned', 'streak_updated', 'avatar_updated', 'bio_updated', 'logout'],
      required: true
    },
    resourceId: { type: mongoose.Schema.Types.ObjectId },
    resourceType: { type: String, enum: ['Task', 'Application', 'Feedback', 'User'] },
    details: { type: String, trim: true },
    ipAddress: { type: String }
  },
  { timestamps: true }
);

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
