import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedStudent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    requiredSkills: [{ type: String, trim: true }],
    rewardPoints: { type: Number, default: 10 },
    deadline: { type: Date, required: true },
    status: { type: String, enum: ['open', 'in_progress', 'completed', 'archived'], default: 'open' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    tags: [{ type: String, trim: true }],
    maxStudents: { type: Number, default: 1 },
    category: { type: String, trim: true },
    isTeamTask: { type: Boolean, default: false },
    applications: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Application' }]
  },
  { timestamps: true }
);

export const Task = mongoose.model('Task', taskSchema);

