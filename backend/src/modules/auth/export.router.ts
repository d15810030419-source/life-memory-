import { Router } from 'express';
import { exportData, exportDataAsCsv } from './export.service';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/export/json', exportData);
router.get('/export/csv', exportDataAsCsv);

export { router as exportRouter };
