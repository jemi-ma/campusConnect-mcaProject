import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    pointsAwarded: { type: Number, default: 0 },
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    verifiedAt: { type: Date, default: Date.now },
    certificateUrl: { type: String },
    skillsUsed: [{ type: String, trim: true }]
  },
  { timestamps: true }
);

export const Contribution = mongoose.model('Contribution', contributionSchema);

