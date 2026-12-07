import { Request } from 'express';

// ─── User Roles ───────────────────────────────────────────────────────────────
export type UserRole = 'customer' | 'admin';

// ─── Address ──────────────────────────────────────────────────────────────────
export interface IAddress {
  _id?: string;
  label: 'Home' | 'Work' | 'Other';
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

// ─── User ─────────────────────────────────────────────────────────────────────
export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  phone?: string;
  role: UserRole;
  addresses: IAddress[];
  defaultAddress?: string;
  isActive: boolean;
  tokenVersion?: number;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  createPasswordResetToken(): string;
}

// ─── Express Request Augmentation ────────────────────────────────────────────
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

// ─── API Response Shapes ─────────────────────────────────────────────────────
export interface ApiSuccessResponse<T = unknown> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors: unknown[];
}

export type ApiResponseType<T = unknown> = ApiSuccessResponse<T> | ApiErrorResponse;

// ─── Pagination ───────────────────────────────────────────────────────────────
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}

// ─── JWT Payload ──────────────────────────────────────────────────────────────
export interface JwtPayload {
  id: string;
  role: UserRole;
  tokenVersion?: number;
  iat?: number;
  exp?: number;
}

export {};
