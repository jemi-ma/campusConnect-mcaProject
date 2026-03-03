import mongoose from 'mongoose';

const badgeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    minPoints: { type: Number, required: true }
  },
  { timestamps: true }
);

export const Badge = mongoose.model('Badge', badgeSchema);

