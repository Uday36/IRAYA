import mongoose, { Document, Schema, Model } from 'mongoose';

interface ICartItem {
  product: mongoose.Types.ObjectId;
  variantSku: string;
  size: string;
  color: string;
  quantity: number;
  price: number;
  productName: string;
  productImage: string;
}

export interface ICart {
  user?: mongoose.Types.ObjectId;
  sessionId?: string;
  items: ICartItem[];
  expiresAt: Date;
  updatedAt: Date;
}

export interface ICartDocument extends Omit<ICart, '_id'>, Document {}

const cartSchema = new Schema<ICartDocument>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    sessionId: { type: String, default: null },
    items: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        variantSku: { type: String, required: true },
        size: { type: String, required: true },
        color: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1, default: 1 },
        price: { type: Number, required: true },
        productName: { type: String, required: true },
        productImage: { type: String, default: '' },
      },
    ],
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days default
    },
  },
  { timestamps: true }
);

// TTL index to auto-delete expired carts
cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
cartSchema.index({ user: 1 });
cartSchema.index({ sessionId: 1 });

const Cart: Model<ICartDocument> = mongoose.model<ICartDocument>('Cart', cartSchema);
export default Cart;
