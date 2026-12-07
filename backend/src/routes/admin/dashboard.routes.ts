import { Router } from 'express';
import { getDashboardSummary } from '../../controllers/adminOps.controller';

const router = Router();

router.get('/summary', getDashboardSummary);

export default router;
