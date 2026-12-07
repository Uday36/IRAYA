import 'dotenv/config';
import readline from 'readline';
import { Writable } from 'stream';
import mongoose from 'mongoose';
import { connectDB } from '../config/db';
import User from '../models/User.model';

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

const promptText = (rl: readline.Interface, question: string): Promise<string> =>
  new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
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

const collectCredentials = async (): Promise<{
  name: string;
  email: string;
  password: string;
}> => {
  const envName = process.env.ADMIN_NAME?.trim();
  const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD;

  if (envName && envEmail && envPassword) {
    return { name: envName, email: envEmail, password: envPassword };
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const name = envName || (await promptText(rl, 'Admin Name: '));
    const email = (envEmail || (await promptText(rl, 'Admin Email: '))).toLowerCase();
    rl.close();

    const password = envPassword || (await promptHidden('Admin Password (min 8 chars, hidden): '));
    return { name, email, password };
  } catch (err) {
    rl.close();
    throw err;
  }
};

const run = async (): Promise<void> => {
  const connected = await connectDB();
  if (!connected) {
    console.error('❌ Cannot seed Admin: MongoDB is not connected.');
    process.exitCode = 1;
    return;
  }

  try {
    const existingAdmin = await User.exists({ role: 'admin' });
    if (existingAdmin) {
      console.error('⛔ An Admin account already exists. Refusing to create another.');
      process.exitCode = 1;
      return;
    }

    const { name, email, password } = await collectCredentials();

    if (!name || name.length < 2) {
      console.error('❌ Validation error: Name must be at least 2 characters.');
      process.exitCode = 1;
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      console.error('❌ Validation error: Please provide a valid email address.');
      process.exitCode = 1;
      return;
    }
    if (!password || password.length < 8) {
      console.error('❌ Validation error: Password must be at least 8 characters.');
      process.exitCode = 1;
      return;
    }

    const duplicateEmail = await User.exists({ email });
    if (duplicateEmail) {
      console.error('❌ A user with this email already exists. Use a unique Admin email.');
      process.exitCode = 1;
      return;
    }

    const admin = await User.create({
      name,
      email,
      password,
      role: 'admin',
      isActive: true,
    });

    console.log(`✅ First Admin account created for ${admin.email} (role: ${admin.role}).`);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    console.error(`❌ Failed to create Admin account: ${message}`);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

run();
