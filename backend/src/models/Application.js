import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: { type: String, enum: ['applied', 'shortlisted', 'selected', 'rejected', 'completed'], default: 'applied' },
    note: { type: String, trim: true }
  },
  { timestamps: true }
);

applicationSchema.index({ task: 1, student: 1 }, { unique: true });

export const Application = mongoose.model('Application', applicationSchema);

