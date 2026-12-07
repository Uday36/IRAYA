import { Router } from 'express';
import {
  adminListCollections,
  adminCreateCollection,
  adminUpdateCollection,
  adminDeleteCollection,
} from '../../controllers/collection.controller';
import { validateBody } from '../../middleware/validate';
import { collectionSchema } from '../../validators/catalog.validator';

const router = Router();

router.get('/', adminListCollections);
router.post('/', validateBody(collectionSchema), adminCreateCollection);
router.put('/:id', validateBody(collectionSchema.partial()), adminUpdateCollection);
router.delete('/:id', adminDeleteCollection);

export default router;
