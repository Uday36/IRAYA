import { Router } from 'express';
import {
  getPublicProducts,
  getFeaturedProducts,
  getNewArrivals,
  getPublicProductBySlug,
  getRelatedProducts,
} from '../controllers/product.controller';

const router = Router();

router.get('/', getPublicProducts);
router.get('/featured', getFeaturedProducts);
router.get('/new-arrivals', getNewArrivals);
router.get('/:id/related', getRelatedProducts);
router.get('/:slug', getPublicProductBySlug);

export default router;
