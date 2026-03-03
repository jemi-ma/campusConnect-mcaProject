import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    certificateUrl: { type: String, trim: true },
    skills: [{ type: String, trim: true }],
    completionDate: { type: Date, required: true }
  },
  { timestamps: true }
);

export const Certificate = mongoose.model('Certificate', certificateSchema);
