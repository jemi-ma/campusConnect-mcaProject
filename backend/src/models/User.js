import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  category: { type: String, default: '' }
});

const badgeRefSchema = new mongoose.Schema({
  badge: { type: mongoose.Schema.Types.ObjectId, ref: 'Badge' },
  awardedAt: { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema(
  {
    // ===== AUTHENTICATION & CORE IDENTITY =====
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'faculty', 'admin'], default: 'student' },
    
    // ===== ROLE-SPECIFIC IDENTIFIERS =====
    // Student-specific required fields
    rollNumber: { type: String, trim: true }, // Required for students during registration
    course: { type: String, trim: true }, // e.g., B.Tech, M.Tech, BCA - Required for students
    
    // Faculty-specific required fields
    facultyId: { type: String, trim: true }, // Required for faculty during registration
    
    // Common institutional fields
    department: { type: String, trim: true }, // Required for both students and faculty
    
    // ===== STUDENT PROFILE (Post-Login Completion) =====
    year: { type: String, enum: ['1st', '2nd', '3rd', '4th'] }, // Semester/year (optional, can be updated later)
    phoneNumber: { type: String, trim: true },
    enrollmentYear: { type: Number },
    cgpa: { type: Number },
    bio: { type: String, trim: true },
    avatar: { type: String, trim: true },
    skills: [skillSchema],
    interests: [{ type: String, trim: true }],
    portfolio: [{ 
      title: String, 
      description: String, 
      url: String, 
      date: Date 
    }],
    github: { type: String, trim: true },
    linkedin: { type: String, trim: true },
    
    // ===== FACULTY PROFILE (Post-Login Completion) =====
    designation: { type: String, trim: true }, // e.g., Assistant Professor, Associate Professor
    yearsOfExperience: { type: Number },
    areasOfExpertise: [{ type: String, trim: true }],
    officeHours: { type: String, trim: true }, // e.g., "Mon-Fri, 2-4 PM"
    professionalBio: { type: String, trim: true },
    
    // ===== APPROVAL & GAMIFICATION =====
    isApproved: { type: Boolean, default: false }, // Faculty approval status (students auto-approved)
    points: { type: Number, default: 0 },
    badges: [badgeRefSchema],
    bookmarkedTasks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Task' }],
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastTaskCompletionDate: { type: Date },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    ratingCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);

