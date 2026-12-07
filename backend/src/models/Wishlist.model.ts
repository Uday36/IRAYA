import mongoose, { Document, Schema, Model } from 'mongoose';

interface IWishlistItem {
  product: mongoose.Types.ObjectId;
  addedAt: Date;
}

export interface IWishlist {
  user: mongoose.Types.ObjectId;
  products: IWishlistItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IWishlistDocument extends Omit<IWishlist, '_id'>, Document {}

const wishlistSchema = new Schema<IWishlistDocument>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    products: [
      {
        product: {
          type: Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        addedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Ensure no duplicate products per user
wishlistSchema.index({ user: 1, 'products.product': 1 }, { unique: false });

const Wishlist: Model<IWishlistDocument> = mongoose.model<IWishlistDocument>(
  'Wishlist',
  wishlistSchema
);
export default Wishlist;
