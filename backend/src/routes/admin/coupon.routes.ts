import { Router } from 'express';
import {
  adminListCoupons,
  adminCreateCoupon,
  adminUpdateCoupon,
  adminDeleteCoupon,
  adminToggleCoupon,
} from '../../controllers/adminOps.controller';
import { validateBody } from '../../middleware/validate';
import { couponSchema } from '../../validators/catalog.validator';

const router = Router();

router.get('/', adminListCoupons);
router.post('/', validateBody(couponSchema), adminCreateCoupon);
router.put('/:id', validateBody(couponSchema.partial()), adminUpdateCoupon);
router.delete('/:id', adminDeleteCoupon);
router.patch('/:id/toggle', adminToggleCoupon);

export default router;
