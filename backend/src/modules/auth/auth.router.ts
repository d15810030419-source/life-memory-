import { Router } from 'express';
import { register, login, logout, refreshToken, getMe } from './auth.service';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', authenticate, logout);
router.post('/refresh', refreshToken);
router.get('/me', authenticate, getMe);

export { router as authRouter };
