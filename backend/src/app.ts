import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import mongoose from 'mongoose';

import { generalLimiter, authLimiter } from './middleware/rateLimiter';
import { errorHandler } from './middleware/errorHandler';
import { protect, adminOnly } from './middleware/auth';

// ─── Route Imports ────────────────────────────────────────────────────────────
import authRoutes from './routes/auth.routes';
import productRoutes from './routes/product.routes';
import categoryRoutes from './routes/category.routes';
import collectionRoutes from './routes/collection.routes';
import settingsRoutes from './routes/settings.routes';
import cartRoutes from './routes/cart.routes';
import wishlistRoutes from './routes/wishlist.routes';
import orderRoutes from './routes/order.routes';
import paymentRoutes from './routes/payment.routes';

// Admin routes
import adminProductRoutes from './routes/admin/product.routes';
import adminCategoryRoutes from './routes/admin/category.routes';
import adminCollectionRoutes from './routes/admin/collection.routes';
import adminOrderRoutes from './routes/admin/order.routes';
import adminCustomerRoutes from './routes/admin/customer.routes';
import adminInventoryRoutes from './routes/admin/inventory.routes';
import adminCouponRoutes from './routes/admin/coupon.routes';
import adminSettingsRoutes from './routes/admin/settings.routes';
import adminDashboardRoutes from './routes/admin/dashboard.routes';
import adminProfileRoutes from './routes/admin/profile.routes';
import adminMediaRoutes from './routes/admin/media.routes';

const app = express();

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ─── Logger ───────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Rate Limiting ────────────────────────────────────────────────────────────
app.use(generalLimiter);
app.use('/api/v1/auth', authLimiter);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  const dbStates: Record<number, string> = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  res.json({
    success: true,
    message: 'IRAYA API is running',
    environment: process.env.NODE_ENV || 'development',
    database: dbStates[mongoose.connection.readyState] || 'unknown',
    timestamp: new Date().toISOString(),
  });
});

// ─── Development-Only DB Diagnostic (never exposed in production) ─────────────
if ((process.env.NODE_ENV || 'development') === 'development') {
  app.get('/api/v1/dev/db-status', async (_req, res) => {
    const dbStates: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };
    const uri = process.env.MONGODB_URI || '';
    const hostType = uri.startsWith('mongodb+srv://')
      ? 'MongoDB Atlas'
      : uri.includes('localhost') || uri.includes('127.0.0.1')
        ? 'Local MongoDB'
        : 'Other';

    const state = dbStates[mongoose.connection.readyState] || 'unknown';
    const collections: Record<string, number> = {};
    if (mongoose.connection.readyState === 1 && mongoose.connection.db) {
      const cols = await mongoose.connection.db.listCollections().toArray();
      for (const c of cols) {
        collections[c.name] = await mongoose.connection.db
          .collection(c.name)
          .countDocuments();
      }
    }

    res.json({
      success: true,
      connectionState: state,
      databaseName: mongoose.connection.db?.databaseName || null,
      hostType,
      collections,
    });
  });
}

// ─── Public Routes ────────────────────────────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/collections', collectionRoutes);
app.use('/api/v1/settings', settingsRoutes);
app.use('/api/v1/cart', cartRoutes);
app.use('/api/v1/payment', paymentRoutes);

// ─── Protected Routes (Require Auth) ─────────────────────────────────────────
app.use('/api/v1/wishlist', protect, wishlistRoutes);
app.use('/api/v1/orders', protect, orderRoutes);

// ─── Admin Routes ─────────────────────────────────────────────────────────────
app.use('/api/v1/admin/products', protect, adminOnly, adminProductRoutes);
app.use('/api/v1/admin/categories', protect, adminOnly, adminCategoryRoutes);
app.use('/api/v1/admin/collections', protect, adminOnly, adminCollectionRoutes);
app.use('/api/v1/admin/orders', protect, adminOnly, adminOrderRoutes);
app.use('/api/v1/admin/customers', protect, adminOnly, adminCustomerRoutes);
app.use('/api/v1/admin/inventory', protect, adminOnly, adminInventoryRoutes);
app.use('/api/v1/admin/coupons', protect, adminOnly, adminCouponRoutes);
app.use('/api/v1/admin/settings', protect, adminOnly, adminSettingsRoutes);
app.use('/api/v1/admin/dashboard', protect, adminOnly, adminDashboardRoutes);
app.use('/api/v1/admin/profile', protect, adminOnly, adminProfileRoutes);
app.use('/api/v1/admin/media', protect, adminOnly, adminMediaRoutes);

// ─── 404 Handler ─────────────────────────────────────────────────────────────
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: `Route ${req.method} ${req.originalUrl} not found`,
    errors: [],
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use(errorHandler);

export default app;
