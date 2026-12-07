import { Router } from 'express';
import {
  createOrder,
  getMyOrders,
  getMyOrderByNumber,
  cancelMyOrder,
} from '../controllers/customerOps.controller';

const router = Router();

router.post('/', createOrder);
router.get('/my-orders', getMyOrders);
router.get('/my-orders/:orderNumber', getMyOrderByNumber);
router.post('/my-orders/:orderNumber/cancel', cancelMyOrder);

export default router;
