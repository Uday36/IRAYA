import { Router } from 'express';
import {
  getAdminSettings,
  updateAdminSettings,
  updateHomepageCMS,
  updateAnnouncementBar,
  uploadCmsImage,
} from '../../controllers/settings.controller';
import { uploadImages } from '../../middleware/upload';

const router = Router();

router.get('/', getAdminSettings);
router.put('/', updateAdminSettings);
router.patch('/homepage', updateHomepageCMS);
router.patch('/announcement', updateAnnouncementBar);
router.post('/upload-image', uploadImages.single('image'), uploadCmsImage);

export default router;
