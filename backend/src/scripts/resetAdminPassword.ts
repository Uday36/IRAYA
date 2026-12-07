import 'dotenv/config';
import readline from 'readline';
import { Writable } from 'stream';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import User from '../models/User.model';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const promptText = (question: string): Promise<string> =>
  new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });

const promptHidden = (question: string): Promise<string> =>
  new Promise((resolve) => {
    let muted = false;
    const mutableStdout = new Writable({
      write(chunk, encoding, callback) {
        if (!muted) {
          process.stdout.write(chunk, encoding);
        }
        callback();
      },
    });

    const rl = readline.createInterface({
      input: process.stdin,
      output: mutableStdout,
      terminal: true,
    });

    process.stdout.write(question);
    muted = true;
    rl.question('', (answer) => {
      muted = false;
      process.stdout.write('\n');
      rl.close();
      resolve(answer);
    });
  });

const isStrongPassword = (password: string): string | null => {
  if (!password || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/[a-z]/.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/[0-9]/.test(password)) {
    return 'Password must include at least one number.';
  }
  return null;
};

const run = async (): Promise<void> => {
  const connected = await connectDB();
  if (!connected) {
    console.error('❌ Cannot reset password: MongoDB is not connected.');
    process.exitCode = 1;
    return;
  }

  try {
    const emailInput =
      process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
      (await promptText('Admin Email: ')).toLowerCase();

    if (!EMAIL_REGEX.test(emailInput)) {
      console.error('❌ Validation error: Please provide a valid email address.');
      process.exitCode = 1;
      return;
    }

    const user = await User.findOne({ email: emailInput });
    if (!user) {
      console.error('❌ No account found with that email address.');
      process.exitCode = 1;
      return;
    }

    if (user.role !== 'admin') {
      console.error('⛔ Refused: That email belongs to a customer account, not an Admin.');
      process.exitCode = 1;
      return;
    }

    const newPassword =
      process.env.ADMIN_NEW_PASSWORD ||
      (await promptHidden('New Admin Password (min 8 chars, upper/lower/number, hidden): '));

    const strengthError = isStrongPassword(newPassword);
    if (strengthError) {
      console.error(`❌ Validation error: ${strengthError}`);
      process.exitCode = 1;
      return;
    }

    const confirmPassword =
      process.env.ADMIN_NEW_PASSWORD ||
      (await promptHidden('Confirm New Admin Password (hidden): '));

    if (newPassword !== confirmPassword) {
      console.error('❌ Passwords do not match.');
      process.exitCode = 1;
      return;
    }

    user.password = newPassword;
    user.tokenVersion = (user.tokenVersion ?? 0) + 1;
    await user.save();

    console.log(
      `✅ Password updated for Admin ${user.email}. Previous sessions have been invalidated.`
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    console.error(`❌ Failed to reset Admin password: ${message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
