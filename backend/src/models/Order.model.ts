import mongoose, { Document, Schema, Model } from 'mongoose';
import { ORDER_STATUS, PAYMENT_STATUS, PAYMENT_METHOD } from '../constants';
import type { OrderStatusType, PaymentStatusType, PaymentMethodType } from '../constants';

// ─── Sub-interfaces ───────────────────────────────────────────────────────────
interface IOrderItem {
  product: mongoose.Types.ObjectId;
  productName: string;
  productImage: string;
  variantSku: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

interface IShippingAddress {
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

interface IStatusHistory {
  status: OrderStatusType;
  timestamp: Date;
  note?: string;
  updatedBy?: mongoose.Types.ObjectId;
}

export interface IOrder {
  orderNumber: string;
  user?: mongoose.Types.ObjectId;
  guestInfo?: { name: string; email: string; phone?: string };
  items: IOrderItem[];
  shippingAddress: IShippingAddress;
  paymentMethod: PaymentMethodType;
  paymentStatus: PaymentStatusType;
  fulfillmentStatus: OrderStatusType;
  razorpay?: { orderId?: string; paymentId?: string; signature?: string };
  codCollected: boolean;
  subtotal: number;
  shippingCost: number;
  discount: number;
  total: number;
  coupon?: { code: string; discount: number };
  shipping?: {
    provider?: string;
    trackingNumber?: string;
    trackingUrl?: string;
    dispatchDate?: Date;
    deliveryDate?: Date;
    notes?: string;
  };
  cancellationReason?: string;
  returnReason?: string;
  notes?: string;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IOrderDocument extends Omit<IOrder, '_id'>, Document {}

// ─── Order Schema ─────────────────────────────────────────────────────────────
const orderSchema = new Schema<IOrderDocument>(
  {
    orderNumber: { type: String, unique: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    guestInfo: {
      name: { type: String },
      email: { type: String },
      phone: { type: String },
    },
    items: [
      {
        product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
        productName: { type: String, required: true },
        productImage: { type: String, default: '' },
        variantSku: { type: String, required: true },
        size: { type: String, required: true },
        color: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true },
        totalPrice: { type: Number, required: true },
      },
    ],
    shippingAddress: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'India' },
    },
    paymentMethod: {
      type: String,
      enum: Object.values(PAYMENT_METHOD),
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.PENDING,
    },
    fulfillmentStatus: {
      type: String,
      enum: Object.values(ORDER_STATUS),
      default: ORDER_STATUS.PENDING_PAYMENT,
    },
    razorpay: {
      orderId: { type: String },
      paymentId: { type: String },
      signature: { type: String },
    },
    codCollected: { type: Boolean, default: false },
    subtotal: { type: Number, required: true, min: 0 },
    shippingCost: { type: Number, default: 0, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    coupon: {
      code: { type: String },
      discount: { type: Number },
    },
    shipping: {
      provider: { type: String },
      trackingNumber: { type: String },
      trackingUrl: { type: String },
      dispatchDate: { type: Date },
      deliveryDate: { type: Date },
      notes: { type: String },
    },
    cancellationReason: { type: String },
    returnReason: { type: String },
    notes: { type: String },
    statusHistory: [
      {
        status: { type: String, enum: Object.values(ORDER_STATUS) },
        timestamp: { type: Date, default: Date.now },
        note: { type: String },
        updatedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      },
    ],
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
orderSchema.index({ user: 1 });
orderSchema.index({ fulfillmentStatus: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ createdAt: -1 });

// ─── Pre-save: generate orderNumber ──────────────────────────────────────────
orderSchema.pre('save', async function (next) {
  if (!this.isNew) return next();

  if (!this.orderNumber) {
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const suffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    this.orderNumber = `IRAYA-${dateStr}-${suffix}`;
  }

  // Set initial payment status based on payment method
  if (this.paymentMethod === PAYMENT_METHOD.COD) {
    this.paymentStatus = PAYMENT_STATUS.COD_PENDING;
  }

  next();
});

const Order: Model<IOrderDocument> = mongoose.model<IOrderDocument>('Order', orderSchema);
export default Order;
