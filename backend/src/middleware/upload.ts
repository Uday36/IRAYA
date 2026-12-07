import multer from 'multer';
import { ApiError } from '../utils/ApiError';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_IMAGE_SIZE_BYTES =
  (Number(process.env.MAX_IMAGE_SIZE_MB) || 5) * 1024 * 1024;

const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm']);
const MAX_VIDEO_SIZE_BYTES =
  (Number(process.env.MAX_VIDEO_SIZE_MB) || 50) * 1024 * 1024;

export const uploadImages = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIMES.has(file.mimetype)) {
      cb(new ApiError(400, 'Invalid image format. Allowed formats: JPG, PNG, WEBP.'));
      return;
    }
    cb(null, true);
  },
});

export const uploadVideo = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_VIDEO_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_VIDEO_MIMES.has(file.mimetype)) {
      cb(new ApiError(400, 'Invalid video format. Allowed formats: MP4, WEBM.'));
      return;
    }
    cb(null, true);
  },
});
