import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { MulterError } from 'multer';
import { ApiError } from '../utils/ApiError';

interface MongoError extends Error {
  code?: number;
  keyValue?: Record<string, unknown>;
}

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction
): void => {
  let statusCode = 500;
  let message = 'Internal Server Error';
  let errors: unknown[] = [];

  // ApiError (our custom error)
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  }

  // Multer file upload errors
  else if (err instanceof MulterError) {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') {
      message = 'Uploaded file exceeds the maximum allowed size limit.';
    } else if (err.code === 'LIMIT_FILE_COUNT') {
      message = 'Too many files uploaded at once.';
    } else {
      message = err.message;
    }
  }

  // Malformed JSON payload from express.json()
  else if (err instanceof SyntaxError && 'body' in err) {
    statusCode = 400;
    message = 'Invalid JSON payload';
  }

  // Mongoose Validation Error
  else if (err instanceof MongooseError.ValidationError) {
    statusCode = 422;
    message = 'Validation Error';
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Mongoose CastError (invalid ObjectId)
  else if (err instanceof MongooseError.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
    errors = [{ field: err.path, message }];
  }

  // JWT - expired
  else if (err instanceof TokenExpiredError) {
    statusCode = 401;
    message = 'Token has expired. Please log in again.';
  }

  // JWT - invalid
  else if (err instanceof JsonWebTokenError) {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }

  // MongoDB Duplicate Key
  else if ((err as MongoError).code === 11000) {
    statusCode = 409;
    const keyValue = (err as MongoError).keyValue ?? {};
    const field = Object.keys(keyValue)[0];
    message = `Duplicate value for field: ${field}`;
    errors = [{ field, message }];
  }

  // Generic Error passthrough
  else {
    message = err.message || message;
  }

  if (process.env.NODE_ENV === 'development' && statusCode === 500) {
    console.error('💥 Error:', err);
  }

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
