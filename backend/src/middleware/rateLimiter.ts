import rateLimit from 'express-rate-limit';
import { Request, Response } from 'express';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'Too many requests. Please try again after 15 minutes.',
      errors: [],
    });
  },
});

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: (req: Request, res: Response) => {
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'Too many authentication attempts. Please try again after 15 minutes.',
      errors: [],
    });
  },
});
