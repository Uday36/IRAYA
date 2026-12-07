import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ICategory {
  name: string;
  slug: string;
  gender: 'men' | 'women' | 'unisex' | 'all';
  parent?: mongoose.Types.ObjectId;
  description?: string;
  image: { url: string; publicId: string };
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryDocument extends Omit<ICategory, '_id'>, Document {}

const categorySchema = new Schema<ICategoryDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    gender: {
      type: String,
      enum: ['men', 'women', 'unisex', 'all'],
      required: true,
      default: 'all',
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
    },
    description: { type: String },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Pre-save: generate slug from name
const slugify = (text: string): string =>
  text.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

categorySchema.pre('save', async function (next) {
  if (!this.isModified('name') && this.slug) return next();
  let baseSlug = slugify(this.name);
  let slug = baseSlug;
  let count = 0;
  while (true) {
    const existing = await Category.findOne({ slug, _id: { $ne: this._id } });
    if (!existing) break;
    count++;
    slug = `${baseSlug}-${count}`;
  }
  this.slug = slug;
  next();
});

const Category: Model<ICategoryDocument> = mongoose.model<ICategoryDocument>(
  'Category',
  categorySchema
);
export default Category;
