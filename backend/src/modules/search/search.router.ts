import { Router } from 'express';
import { search, getSearchSuggestions } from './search.service';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.post('/', search);
router.get('/suggestions', getSearchSuggestions);

export { router as searchRouter };
