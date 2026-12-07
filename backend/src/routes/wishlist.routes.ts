import { Router } from 'express';
import {
  getWishlist,
  toggleWishlist,
  clearWishlist,
} from '../controllers/customerOps.controller';

const router = Router();

router.get('/', getWishlist);
router.post('/toggle/:productId', toggleWishlist);
router.delete('/', clearWishlist);

export default router;
