import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    userId: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User', 
      required: true 
    },
    title: { 
      type: String, 
      required: true, 
      trim: true 
    },
    description: { 
      type: String, 
      trim: true 
    },
    issuer: { 
      type: String, 
      trim: true 
    },
    date: { 
      type: Date, 
      required: true 
    },
    documentUrl: { 
      type: String, 
      trim: true 
    }
  },
  { timestamps: true }
);

export const Achievement = mongoose.model('Achievement', achievementSchema);