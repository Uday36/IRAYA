import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ICoupon {
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit?: number;
  usedCount: number;
  userUsageLimit: number;
  expiresAt?: Date;
  isActive: boolean;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICouponDocument extends Omit<ICoupon, '_id'>, Document {
  isValid(orderAmount: number, userId: string): Promise<{ valid: boolean; reason?: string }>;
}

const couponSchema = new Schema<ICouponDocument>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['percentage', 'fixed'],
      required: true,
    },
    value: { type: Number, required: true, min: 0 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number },
    usageLimit: { type: Number },
    usedCount: { type: Number, default: 0 },
    userUsageLimit: { type: Number, default: 1 },
    expiresAt: { type: Date },
    isActive: { type: Boolean, default: true },
    description: { type: String },
  },
  { timestamps: true }
);

// ─── Instance Method: isValid ─────────────────────────────────────────────────
couponSchema.methods.isValid = async function (
  orderAmount: number,
  userId: string
): Promise<{ valid: boolean; reason?: string }> {
  if (!this.isActive) return { valid: false, reason: 'Coupon is inactive' };

  if (this.expiresAt && new Date() > this.expiresAt) {
    return { valid: false, reason: 'Coupon has expired' };
  }

  if (this.usageLimit !== undefined && this.usedCount >= this.usageLimit) {
    return { valid: false, reason: 'Coupon usage limit reached' };
  }

  if (orderAmount < this.minOrderAmount) {
    return {
      valid: false,
      reason: `Minimum order amount of ₹${this.minOrderAmount} required`,
    };
  }

  // Check per-user usage limit (requires Order model)
  try {
    const Order = mongoose.model('Order');
    const userUsageCount = await Order.countDocuments({
      user: userId,
      'coupon.code': this.code,
    });
    if (userUsageCount >= this.userUsageLimit) {
      return { valid: false, reason: 'You have already used this coupon' };
    }
  } catch {
    // Order model might not be available in some contexts
  }

  return { valid: true };
};

const Coupon: Model<ICouponDocument> = mongoose.model<ICouponDocument>('Coupon', couponSchema);
export default Coupon;
