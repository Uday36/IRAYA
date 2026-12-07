import { Router } from 'express';
import {
  adminListProducts,
  adminGetProduct,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminTogglePublish,
  adminToggleFeature,
  adminUploadRawImages,
  adminUploadProductImages,
  adminDeleteProductImage,
} from '../../controllers/product.controller';
import { validateBody } from '../../middleware/validate';
import { uploadImages } from '../../middleware/upload';
import { productSchema, productUpdateSchema } from '../../validators/catalog.validator';

const router = Router();

router.get('/', adminListProducts);
router.post('/upload-images', uploadImages.array('images', 10), adminUploadRawImages);
router.post('/', validateBody(productSchema), adminCreateProduct);
router.get('/:id', adminGetProduct);
router.put('/:id', validateBody(productUpdateSchema), adminUpdateProduct);
router.delete('/:id', adminDeleteProduct);
router.patch('/:id/publish', adminTogglePublish);
router.patch('/:id/feature', adminToggleFeature);
router.post('/:id/images', uploadImages.array('images', 10), adminUploadProductImages);
router.delete('/:id/images/:publicId', adminDeleteProductImage);

export default router;
