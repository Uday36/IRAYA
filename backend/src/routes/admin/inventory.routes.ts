import { Router } from 'express';
import {
  getInventoryLogs,
  adjustInventory,
  getLowStockProducts,
} from '../../controllers/adminOps.controller';
import { validateBody } from '../../middleware/validate';
import { stockAdjustSchema } from '../../validators/catalog.validator';

const router = Router();

router.get('/logs', getInventoryLogs);
router.post('/adjust', validateBody(stockAdjustSchema), adjustInventory);
router.get('/low-stock', getLowStockProducts);

export default router;
