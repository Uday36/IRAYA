import { Router } from 'express';
import {
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  updateAdminProfileSchema,
  changeAdminPasswordSchema,
} from '../../controllers/adminProfile.controller';
import { validateBody } from '../../middleware/validate';

const router = Router();

router.get('/', getAdminProfile);
router.put('/', validateBody(updateAdminProfileSchema), updateAdminProfile);
router.patch('/password', validateBody(changeAdminPasswordSchema), changeAdminPassword);

export default router;
