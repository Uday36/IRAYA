import { v2 as cloudinary } from 'cloudinary';
import { ApiError } from '../utils/ApiError';

export const isCloudinaryConfigured = (): boolean => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  return Boolean(
    CLOUDINARY_CLOUD_NAME &&
      CLOUDINARY_API_KEY &&
      CLOUDINARY_API_SECRET &&
      !CLOUDINARY_CLOUD_NAME.includes('your_')
  );
};

const configureCloudinary = (): void => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
};

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  resourceType: 'image' | 'video';
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  duration?: number;
  thumbnailUrl?: string;
}

export const uploadImageBuffer = (
  buffer: Buffer,
  folder = 'iraya/products'
): Promise<CloudinaryUploadResult> => {
  configureCloudinary();
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error || !result) {
          return reject(
            new ApiError(500, error?.message || 'Failed to upload image to Cloudinary')
          );
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: 'image',
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
        });
      }
    );
    stream.end(buffer);
  });
};

export const uploadVideoBuffer = (
  buffer: Buffer,
  folder = 'iraya/videos'
): Promise<CloudinaryUploadResult> => {
  configureCloudinary();
  const maxDurationSec = Number(process.env.MAX_VIDEO_DURATION_SECONDS) || 60;

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'video',
      },
      async (error, result) => {
        if (error || !result) {
          return reject(
            new ApiError(500, error?.message || 'Failed to upload video to Cloudinary')
          );
        }

        const duration = typeof result.duration === 'number' ? result.duration : 0;
        if (duration > maxDurationSec) {
          await cloudinary.uploader
            .destroy(result.public_id, { resource_type: 'video' })
            .catch(() => {});
          return reject(
            new ApiError(
              400,
              `Video duration (${Math.round(duration)}s) exceeds the maximum allowed ${maxDurationSec}s.`
            )
          );
        }

        const thumbnailUrl = cloudinary.url(result.public_id, {
          resource_type: 'video',
          format: 'jpg',
          secure: true,
          transformation: [{ width: 960, crop: 'scale', quality: 'auto' }],
        });

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: 'video',
          format: result.format,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          duration,
          thumbnailUrl,
        });
      }
    );
    stream.end(buffer);
  });
};

export const deleteCloudinaryAsset = async (
  publicId: string,
  resourceType: 'image' | 'video' = 'image'
): Promise<void> => {
  if (!publicId || !isCloudinaryConfigured()) return;
  configureCloudinary();
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};

export const deleteCloudinaryImage = async (publicId: string): Promise<void> => {
  return deleteCloudinaryAsset(publicId, 'image');
};
