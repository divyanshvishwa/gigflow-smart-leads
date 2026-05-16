import { Router } from 'express';
import { authMiddleware } from '../../common/middlewares/auth.middleware';
import { asyncHandler } from '../../common/middlewares/validate.middleware';
import { usersController } from './users.controller';

const router = Router();

router.get('/me', authMiddleware, asyncHandler(usersController.me));

export default router;
