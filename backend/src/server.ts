
import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app';
import { connectDB } from './config/db';

const PORT = Number(process.env.PORT) || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const IS_PRODUCTION = NODE_ENV === 'production';

const startServer = async (): Promise<void> => {
  let server: ReturnType<typeof app.listen> | null = null;
  let isShuttingDown = false;

  try {
    // 1. Connect to MongoDB before starting the API server
    const dbConnected = await connectDB();

    // 2. Never start production without a working database
    if (IS_PRODUCTION && !dbConnected) {
      throw new Error(
        'MongoDB connection is required in production. Server startup aborted.'
      );
    }

    // 3. Start Express server
    server = app.listen(PORT, () => {
      console.log('');
      console.log('╔══════════════════════════════════════════╗');
      console.log('║             IRAYA Backend API            ║');
      console.log('╚══════════════════════════════════════════╝');
      console.log(`  Environment : ${NODE_ENV}`);
      console.log(
        `  Database    : ${dbConnected ? 'Connected' : 'Not connected (degraded mode)'}`
      );
      console.log(`  Port        : ${PORT}`);
      console.log(`  API Base    : /api/v1`);
      console.log(`  Health      : /health`);
      console.log('');
    });

    // 4. Graceful shutdown
    const gracefulShutdown = (signal: string): void => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`\n${signal} received. Shutting down gracefully...`);

      if (!server) {
        process.exit(0);
        return;
      }

      server.close(async (error) => {
        if (error) {
          console.error('HTTP server shutdown error:', error);
          process.exit(1);
          return;
        }

        try {
          if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log('MongoDB connection closed.');
          }

          console.log('HTTP server closed.');
          process.exit(0);
        } catch (shutdownError) {
          console.error('Shutdown error:', shutdownError);
          process.exit(1);
        }
      });
    };

    process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.once('SIGINT', () => gracefulShutdown('SIGINT'));

    // 5. Handle unexpected promise errors
    process.on('unhandledRejection', (reason: unknown) => {
      console.error('Unhandled Promise Rejection:', reason);
      gracefulShutdown('UNHANDLED_REJECTION');
    });

    // 6. Handle unexpected application errors
    process.on('uncaughtException', (error: Error) => {
      console.error('Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });
  } catch (error) {
    console.error('Failed to start IRAYA backend:', error);

    try {
      if (mongoose.connection.readyState !== 0) {
        await mongoose.connection.close();
      }
    } catch (closeError) {
      console.error('MongoDB cleanup error:', closeError);
    }

    process.exit(1);
  }
};

void startServer();
