import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ICollection {
  name: string;
  slug: string;
  description?: string;
  gender: 'men' | 'women' | 'unisex' | 'all';
  image: { url: string; publicId: string };
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
  seo?: { title?: string; description?: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface ICollectionDocument extends Omit<ICollection, '_id'>, Document {}

const slugify = (text: string): string =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

const collectionSchema = new Schema<ICollectionDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true },
    gender: {
      type: String,
      enum: ['men', 'women', 'unisex', 'all'],
      default: 'all',
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
    seo: {
      title: { type: String },
      description: { type: String },
    },
  },
  { timestamps: true }
);

collectionSchema.pre('save', async function (next) {
  if (!this.isModified('name') && this.slug) return next();
  const baseSlug = slugify(this.name);
  let slug = baseSlug;
  let count = 0;
  while (true) {
    const existing = await Collection.findOne({ slug, _id: { $ne: this._id } });
    if (!existing) break;
    count++;
    slug = `${baseSlug}-${count}`;
  }
  this.slug = slug;
  next();
});

const Collection: Model<ICollectionDocument> = mongoose.model<ICollectionDocument>(
  'Collection',
  collectionSchema
);
export default Collection;
