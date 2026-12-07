import mongoose, { Document, Schema, Model } from 'mongoose';

// ─── Interfaces ───────────────────────────────────────────────────────────────
interface IProductImage {
  url: string;
  publicId: string;
  alt?: string;
  order: number;
}

interface IProductVariant {
  size: string;
  color: string;
  colorHex?: string;
  sku: string;
  stock: number;
  reserved: number;
  sold: number;
  lowStockThreshold: number;
  isAvailable: boolean;
}

interface IProductSeo {
  title?: string;
  description?: string;
  keywords: string[];
}

export interface IProduct {
  name: string;
  slug: string;
  sku: string;
  description?: string;
  shortDescription?: string;
  gender: 'men' | 'women' | 'unisex';
  category: mongoose.Types.ObjectId;
  collections: mongoose.Types.ObjectId[];
  subcategory?: string;
  price: number;
  originalPrice?: number;
  images: IProductImage[];
  mainImage: { url: string; publicId: string };
  variants: IProductVariant[];
  sizes: string[];
  colors: string[];
  isFeatured: boolean;
  isPublished: boolean;
  isActive: boolean;
  tags: string[];
  material?: string;
  careInstructions?: string;
  seo: IProductSeo;
  createdAt: Date;
  updatedAt: Date;
  discountPercentage: number;
}

export interface IProductDocument extends Omit<IProduct, 'discountPercentage'>, Document {
  discountPercentage: number;
}

// ─── Helper: slugify ──────────────────────────────────────────────────────────
const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// ─── Product Schema ───────────────────────────────────────────────────────────
const productSchema = new Schema<IProductDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true, uppercase: true },
    description: { type: String },
    shortDescription: { type: String },
    gender: {
      type: String,
      enum: ['men', 'women', 'unisex'],
      required: true,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: true,
    },
    collections: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Collection',
      },
    ],
    subcategory: { type: String },
    price: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, min: 0 },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true },
        alt: { type: String },
        order: { type: Number, default: 0 },
      },
    ],
    mainImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    variants: [
      {
        size: { type: String, required: true },
        color: { type: String, required: true },
        colorHex: { type: String },
        sku: { type: String, required: true },
        stock: { type: Number, default: 0, min: 0 },
        reserved: { type: Number, default: 0, min: 0 },
        sold: { type: Number, default: 0, min: 0 },
        lowStockThreshold: { type: Number, default: 5, min: 0 },
        isAvailable: { type: Boolean, default: true },
      },
    ],
    sizes: [{ type: String }],
    colors: [{ type: String }],
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    tags: [{ type: String }],
    material: { type: String },
    careInstructions: { type: String },
    seo: {
      title: { type: String },
      description: { type: String },
      keywords: [{ type: String }],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────
productSchema.index({ gender: 1 });
productSchema.index({ category: 1 });
productSchema.index({ isFeatured: 1 });
productSchema.index({ isPublished: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ name: 'text', tags: 'text' });

// ─── Virtual: discountPercentage ─────────────────────────────────────────────
productSchema.virtual('discountPercentage').get(function (this: IProductDocument) {
  if (!this.originalPrice || this.originalPrice <= this.price) return 0;
  return Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
});

// ─── Pre-save: generate slug ──────────────────────────────────────────────────
productSchema.pre('save', async function (next) {
  if (!this.isModified('name') && this.slug) return next();

  let baseSlug = slugify(this.name);
  let slug = baseSlug;
  let count = 0;

  while (true) {
    const existing = await Product.findOne({ slug, _id: { $ne: this._id } });
    if (!existing) break;
    count++;
    slug = `${baseSlug}-${count}`;
  }

  this.slug = slug;
  next();
});

const Product: Model<IProductDocument> = mongoose.model<IProductDocument>('Product', productSchema);
export default Product;
