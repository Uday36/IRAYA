import { Router } from 'express';
import {
  adminListCategories,
  adminCreateCategory,
  adminUpdateCategory,
  adminDeleteCategory,
} from '../../controllers/category.controller';
import { validateBody } from '../../middleware/validate';
import { categorySchema } from '../../validators/catalog.validator';

const router = Router();

router.get('/', adminListCategories);
router.post('/', validateBody(categorySchema), adminCreateCategory);
router.put('/:id', validateBody(categorySchema.partial()), adminUpdateCategory);
router.delete('/:id', adminDeleteCategory);

export default router;
