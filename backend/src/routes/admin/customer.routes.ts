import { Router } from 'express';
import {
  adminListCustomers,
  adminToggleCustomerStatus,
} from '../../controllers/adminOps.controller';

const router = Router();

router.get('/', adminListCustomers);
router.patch('/:id/status', adminToggleCustomerStatus);

export default router;
