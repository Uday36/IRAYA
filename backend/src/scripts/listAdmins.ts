import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import User from '../models/User.model';

const run = async (): Promise<void> => {
  const connected = await connectDB();
  if (!connected) {
    console.error('❌ Cannot list Admins: MongoDB is not connected.');
    process.exitCode = 1;
    return;
  }

  try {
    const admins = await User.find({ role: 'admin' })
      .select('name email role isActive createdAt')
      .sort({ createdAt: 1 });

    if (admins.length === 0) {
      console.log('ℹ️  No Admin accounts exist in the database.');
      return;
    }

    console.log(`\nFound ${admins.length} Admin account(s):\n`);
    console.table(
      admins.map((a) => ({
        Name: a.name,
        Email: a.email,
        Role: a.role,
        Active: a.isActive,
        CreatedAt: a.createdAt ? new Date(a.createdAt).toISOString() : '',
      }))
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    console.error(`❌ Failed to query Admin accounts: ${message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
