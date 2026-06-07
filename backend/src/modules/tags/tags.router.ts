import { Router } from 'express';
import { getTags, createTag, deleteTag } from './tags.service';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', getTags);
router.post('/', createTag);
router.delete('/:id', deleteTag);

export { router as tagsRouter };
