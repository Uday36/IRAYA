import { Router } from 'express';
import {
  listMediaAssets,
  uploadMediaImages,
  uploadMediaVideo,
  deleteMediaAsset,
} from '../../controllers/media.controller';
import { uploadImages, uploadVideo } from '../../middleware/upload';

const router = Router();

router.get('/', listMediaAssets);
router.post('/upload-images', uploadImages.array('images', 10), uploadMediaImages);
router.post('/upload-video', uploadVideo.single('video'), uploadMediaVideo);
router.delete('/:id', deleteMediaAsset);

export default router;
