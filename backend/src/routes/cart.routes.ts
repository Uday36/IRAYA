import { Router } from 'express';
import { getCart, syncCart } from '../controllers/customerOps.controller';
import { protect } from '../middleware/auth';

const router = Router();

router.get('/', protect, getCart);
router.put('/sync', protect, syncCart);

export default router;
