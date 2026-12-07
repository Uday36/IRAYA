import { Router } from 'express';
import {
  adminListOrders,
  adminGetOrder,
  adminUpdateOrderStatus,
  adminUpdateShipping,
  adminMarkCodCollected,
} from '../../controllers/adminOps.controller';

const router = Router();

router.get('/', adminListOrders);
router.get('/:id', adminGetOrder);
router.patch('/:id/status', adminUpdateOrderStatus);
router.patch('/:id/shipping', adminUpdateShipping);
router.patch('/:id/cod-collected', adminMarkCodCollected);

export default router;
