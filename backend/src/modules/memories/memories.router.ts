import { Router } from 'express';
import { createMemory, getMemories, getMemory, updateMemory, deleteMemory, getOnThisDay } from './memories.service';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', createMemory);
router.get('/', getMemories);
router.get('/on-this-day', getOnThisDay);
router.get('/:id', getMemory);
router.put('/:id', updateMemory);
router.delete('/:id', deleteMemory);

export { router as memoriesRouter };
