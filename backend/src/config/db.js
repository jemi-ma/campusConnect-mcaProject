import mongoose from 'mongoose';

export async function connectDB(uri) {
  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      w: 'majority'
    });
    console.log('MongoDB connected successfully');
  } catch (err) {
    console.error('Mongo connection error:', err.message);
    console.error('Make sure:');
    console.error('1. Your IP is whitelisted in MongoDB Atlas (Network Access)');
    console.error('2. Database username/password are correct');
    console.error('3. Connection string is valid');
    process.exit(1);
  }
}

