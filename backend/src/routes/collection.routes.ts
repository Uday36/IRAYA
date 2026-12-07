import { Router } from 'express';
import {
  getPublicCollections,
  getPublicCollectionBySlug,
} from '../controllers/collection.controller';

const router = Router();

router.get('/', getPublicCollections);
router.get('/:slug', getPublicCollectionBySlug);

export default router;
