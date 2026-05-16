import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authController } from './auth.controller';
import { loginSchema, registerSchema } from './auth.validation';
import { asyncHandler, validate } from '../../common/middlewares/validate.middleware';
import { usersController } from '../users/users.controller';
import { authMiddleware } from '../../common/middlewares/auth.middleware';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try later' },
});

router.post('/register', authLimiter, validate(registerSchema), asyncHandler(authController.register));
router.post('/login', authLimiter, validate(loginSchema), asyncHandler(authController.login));
router.get('/me', authMiddleware, asyncHandler(usersController.me));

export default router;
