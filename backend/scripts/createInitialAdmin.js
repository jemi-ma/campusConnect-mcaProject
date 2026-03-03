import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { User } from '../src/models/User.js';

dotenv.config();

const createInitialAdmin = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@campus.edu', role: 'admin' });
    
    if (existingAdmin) {
      console.log('Admin user already exists:');
      console.log(`Email: ${existingAdmin.email}`);
      console.log(`Name: ${existingAdmin.name}`);
      console.log('Use these credentials to login');
      process.exit(0);
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash('Admin@123', saltRounds);

    // Create admin user
    const admin = new User({
      name: 'System Administrator',
      email: 'admin@campus.edu',
      passwordHash: hashedPassword,
      role: 'admin',
      department: 'Administration',
      isApproved: true,
      isActive: true
    });

    await admin.save();
    
    console.log('✅ Initial admin user created successfully!');
    console.log('\n--- ADMIN CREDENTIALS ---');
    console.log('Email: admin@campus.edu');
    console.log('Password: Admin@123');
    console.log('------------------------\n');
    console.log('⚠️  Please change the password after first login!');
    
    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createInitialAdmin();