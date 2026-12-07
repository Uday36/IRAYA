import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app';
import { connectDB } from './config/db';

const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const startServer = async (): Promise<void> => {
  try {
    // Connect to MongoDB (gracefully handles missing/unavailable DB)
    const dbConnected = await connectDB();

    // Start Express server
    const server = app.listen(PORT, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════╗');
      console.log('║          IRAYA Backend API               ║');
      console.log('╚══════════════════════════════════════════╝');
      console.log(`  🌍 Environment : ${NODE_ENV}`);
      console.log(`  🗄️  Database    : ${dbConnected ? 'Connected' : 'Not connected (degraded mode)'}`);
      console.log(`  🚀 Server      : http://localhost:${PORT}`);
      console.log(`  📡 API Base    : http://localhost:${PORT}/api/v1`);
      console.log(`  ❤️  Health     : http://localhost:${PORT}/health`);
      console.log('');
    });

    // ─── Graceful Shutdown ─────────────────────────────────────────────────
    const gracefulShutdown = (signal: string) => {
      console.log(`\n📴 ${signal} received. Shutting down gracefully...`);
      server.close(async () => {
        if (mongoose.connection.readyState !== 0) {
          await mongoose.connection.close().catch(() => {});
          console.log('🗄️  MongoDB connection closed.');
        }
        console.log('💤 HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    process.on('unhandledRejection', (reason: unknown) => {
      console.error('💥 Unhandled Rejection:', reason);
      server.close(() => process.exit(1));
    });
  } catch (error) {
    console.error('💥 Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
