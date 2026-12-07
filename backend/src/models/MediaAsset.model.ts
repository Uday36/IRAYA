import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IMediaAsset {
  url: string;
  publicId: string;
  resourceType: 'image' | 'video';
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  duration?: number;
  thumbnailUrl?: string;
  folder: string;
  originalFilename?: string;
  uploadedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface IMediaAssetDocument extends Omit<IMediaAsset, '_id'>, Document {}

const mediaAssetSchema = new Schema<IMediaAssetDocument>(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true, unique: true },
    resourceType: {
      type: String,
      enum: ['image', 'video'],
      required: true,
      default: 'image',
    },
    format: { type: String },
    width: { type: Number },
    height: { type: Number },
    bytes: { type: Number },
    duration: { type: Number },
    thumbnailUrl: { type: String },
    folder: { type: String, default: 'iraya/general' },
    originalFilename: { type: String },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

mediaAssetSchema.index({ resourceType: 1, createdAt: -1 });

const MediaAsset: Model<IMediaAssetDocument> = mongoose.model<IMediaAssetDocument>(
  'MediaAsset',
  mediaAssetSchema
);
export default MediaAsset;
