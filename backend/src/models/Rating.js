import mongoose from 'mongoose';

const ratingSchema = new mongoose.Schema(
  {
    rater: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ratee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
    raterRole: { type: String, enum: ['student', 'faculty'], required: true }
  },
  { timestamps: true }
);

export const Rating = mongoose.model('Rating', ratingSchema);
