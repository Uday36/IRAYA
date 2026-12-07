
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const mongoUri = process.env.MONGODB_URI;

const isProduction = process.env.NODE_ENV === 'production';

// MongoDB connection event listeners
mongoose.connection.on('connected', () => {
  console.log('✅ MongoDB connected successfully');
});

mongoose.connection.on('error', (error) => {
  console.error('❌ MongoDB connection error:', error.message);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected');
});

export const connectDB = async (): Promise<boolean> => {
  // Check whether MongoDB URI exists
  if (!mongoUri || mongoUri.includes('username:password@cluster')) {
    const message = 'MONGODB_URI is missing or contains a placeholder value.';

    console.error(`❌ ${message}`);

    if (isProduction) {
      throw new Error(message);
    }

    console.warn('⚠️ Running locally without database connection.');
    return false;
  }

  try {
    console.log('🔄 Connecting to MongoDB...');

    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
      minPoolSize: 0,
    });

    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);

    return true;

  } catch (error) {
    const message =
      error instanceof Error ? error.message : String(error);

    console.error('❌ MongoDB connection failed:', message);

    if (isProduction) {
      throw new Error(
        `Production database connection failed: ${message}`
      );
    }

    console.warn('⚠️ Local development will continue without MongoDB.');
    return false;
  }
};
