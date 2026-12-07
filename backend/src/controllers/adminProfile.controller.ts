import { Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { z } from 'zod';
import User from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

export const updateAdminProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please provide a valid email').toLowerCase(),
});

export const changeAdminPasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
    .regex(/[a-z]/, 'Password must include at least one lowercase letter')
    .regex(/[0-9]/, 'Password must include at least one number'),
});

export const getAdminProfile = asyncHandler(async (req: Request, res: Response) => {
  const admin = await User.findById(req.user?._id).select(
    'name email role isActive createdAt updatedAt'
  );
  if (!admin) throw new ApiError(404, 'Admin account not found');
  res.status(200).json(new ApiResponse(200, { admin }, 'Admin profile fetched'));
});

export const updateAdminProfile = asyncHandler(async (req: Request, res: Response) => {
  const { name, email } = req.body;
  const adminId = req.user?._id;

  const duplicate = await User.findOne({ email, _id: { $ne: adminId } });
  if (duplicate) {
    throw new ApiError(409, 'Another account is already using this email address');
  }

  const admin = await User.findByIdAndUpdate(
    adminId,
    { $set: { name, email } }, // Explicitly never touches role or isActive
    { new: true, runValidators: true }
  ).select('name email role isActive createdAt updatedAt');

  if (!admin) throw new ApiError(404, 'Admin account not found');
  res.status(200).json(new ApiResponse(200, { admin }, 'Admin profile updated'));
});

export const changeAdminPassword = asyncHandler(async (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await User.findById(req.user?._id).select('+password');
  if (!admin) throw new ApiError(404, 'Admin account not found');

  const isMatch = await admin.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  admin.password = newPassword;
  admin.tokenVersion = (admin.tokenVersion ?? 0) + 1;
  await admin.save();

  const secret = process.env.JWT_SECRET;
  if (!secret) throw new ApiError(500, 'JWT_SECRET is not configured');

  const tv = admin.tokenVersion ?? 0;
  const expiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];
  const accessToken = jwt.sign({ id: String(admin._id), role: admin.role, tokenVersion: tv }, secret, {
    expiresIn,
  });

  const refreshSecret = process.env.JWT_REFRESH_SECRET || secret;
  const refreshExp = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  const refreshToken = jwt.sign(
    { id: String(admin._id), role: admin.role, tokenVersion: tv },
    refreshSecret,
    { expiresIn: refreshExp }
  );

  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.status(200).json(
    new ApiResponse(
      200,
      { token: accessToken },
      'Password updated. Previous sessions have been invalidated.'
    )
  );
});
