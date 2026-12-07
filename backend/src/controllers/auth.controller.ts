import { Request, Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.model';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { asyncHandler } from '../utils/asyncHandler';

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, 'JWT_SECRET is not configured on the server');
  }
  return secret;
};

const getRefreshSecret = (): string => {
  return process.env.JWT_REFRESH_SECRET || getJwtSecret();
};

const signAccessToken = (id: string, role: string, tokenVersion = 0): string => {
  const expiresIn = (process.env.JWT_EXPIRES_IN || '1d') as SignOptions['expiresIn'];
  return jwt.sign({ id, role, tokenVersion }, getJwtSecret(), { expiresIn });
};

const signRefreshToken = (id: string, role: string, tokenVersion = 0): string => {
  const expiresIn = (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as SignOptions['expiresIn'];
  return jwt.sign({ id, role, tokenVersion }, getRefreshSecret(), { expiresIn });
};

const setAuthCookies = (res: Response, accessToken: string, refreshToken: string): void => {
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
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password, phone, role: 'customer' });
  const tv = user.tokenVersion ?? 0;
  const accessToken = signAccessToken(String(user._id), user.role, tv);
  const refreshToken = signRefreshToken(String(user._id), user.role, tv);
  setAuthCookies(res, accessToken, refreshToken);

  const safeUser = user.toObject();
  delete safeUser.password;

  res.status(201).json(
    new ApiResponse(201, { user: safeUser, token: accessToken }, 'Account registered successfully')
  );
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Your account has been deactivated. Please contact support.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const tv = user.tokenVersion ?? 0;
  const accessToken = signAccessToken(String(user._id), user.role, tv);
  const refreshToken = signRefreshToken(String(user._id), user.role, tv);
  setAuthCookies(res, accessToken, refreshToken);

  const safeUser = user.toObject();
  delete safeUser.password;

  res.status(200).json(
    new ApiResponse(200, { user: safeUser, token: accessToken }, 'Logged in successfully')
  );
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  res.status(200).json(new ApiResponse(200, null, 'Logged out successfully'));
});

export const refreshToken = asyncHandler(async (req: Request, res: Response) => {
  const token = (req.cookies?.refreshToken as string | undefined) || req.body?.refreshToken;
  if (!token) {
    throw new ApiError(401, 'Refresh token missing');
  }

  const decoded = jwt.verify(token, getRefreshSecret()) as {
    id: string;
    role: string;
    tokenVersion?: number;
  };
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User not found or inactive');
  }
  if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
    throw new ApiError(401, 'Session invalidated. Please log in again.');
  }

  const tv = user.tokenVersion ?? 0;
  const newAccessToken = signAccessToken(String(user._id), user.role, tv);
  const newRefreshToken = signRefreshToken(String(user._id), user.role, tv);
  setAuthCookies(res, newAccessToken, newRefreshToken);

  res.status(200).json(
    new ApiResponse(200, { token: newAccessToken }, 'Token refreshed')
  );
});

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  res.status(200).json(new ApiResponse(200, { user: req.user }, 'Profile fetched'));
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findByIdAndUpdate(
    req.user?._id,
    { $set: { name: req.body.name, phone: req.body.phone } },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json(new ApiResponse(200, { user }, 'Profile updated'));
});

export const addAddress = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user?._id);
  if (!user) throw new ApiError(404, 'User not found');

  if (req.body.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
    req.body.isDefault = true;
  }

  user.addresses.push(req.body);
  await user.save();

  res.status(201).json(new ApiResponse(201, { addresses: user.addresses }, 'Address added'));
});

export const deleteAddress = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user?._id);
  if (!user) throw new ApiError(404, 'User not found');

  user.addresses = user.addresses.filter(
    (addr) => String(addr._id) !== req.params.addressId
  );
  await user.save();

  res.status(200).json(new ApiResponse(200, { addresses: user.addresses }, 'Address removed'));
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() });

  if (user) {
    user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });
  }

  res.status(200).json(
    new ApiResponse(
      200,
      null,
      'If an account exists with that email, password reset instructions have been generated.'
    )
  );
});

export const resetPassword = asyncHandler(async (req: Request, res: Response) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new ApiError(400, 'Reset token is invalid or has expired');
  }

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  res.status(200).json(new ApiResponse(200, null, 'Password has been reset successfully'));
});
