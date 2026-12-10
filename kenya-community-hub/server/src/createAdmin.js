import dns from 'node:dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

async function createAdmin() {
  try {
    console.log('1. Checking administrator configuration...');

    const name = process.env.ADMIN_NAME?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const mongoURI = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!name || !email || !password || !mongoURI) {
      throw new Error('One or more required environment variables are missing.');
    }

    if (password.length < 12) {
      throw new Error('Administrator password must be at least 12 characters.');
    }

    console.log('2. Connecting to MongoDB...');

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000
    });

    console.log('3. MongoDB connected successfully.');
    console.log('4. Checking whether the administrator exists...');

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      console.log('An account with this email already exists. No changes made.');
      return;
    }

    console.log('5. Creating administrator account...');

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
      isActive: true
    });

    console.log('SUCCESS: Administrator account created!');
  } catch (error) {
    console.error('ADMIN CREATION ERROR:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect().catch(() => {});
  }
}

await createAdmin();