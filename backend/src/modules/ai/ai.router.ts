import { Router } from 'express';
import { classify, getClassificationStatus } from './ai.service';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/classify', classify);
router.get('/classify/status/:memoryId', getClassificationStatus);

export { router as aiRouter };
