import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import 'dotenv/config';
import { User } from '../src/models/User.js';

async function main() {
  if (!process.env.MONGO_URI) {
    console.error('Missing MONGO_URI in environment');
    process.exit(1);
  }

  const email = process.env.ADMIN_EMAIL || 'jemima@gmail.com';
  const password = process.env.ADMIN_PASSWORD || '1234';
  const name = process.env.ADMIN_NAME || 'Jemima Admin';

  await mongoose.connect(process.env.MONGO_URI);

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Admin already exists:', email);
    await mongoose.disconnect();
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    passwordHash,
    role: 'admin',
    isApproved: true
  });

  console.log('Admin created:', email);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  mongoose.disconnect();
  process.exit(1);
});






