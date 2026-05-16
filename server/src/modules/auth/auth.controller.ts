import type { Request, Response } from 'express';
import { authService } from './auth.service';
import { created, ok } from '../../common/utils/apiResponse';
import type { LoginInput, RegisterInput } from './auth.validation';

export const authController = {
  async register(req: Request, res: Response): Promise<Response> {
    const result = await authService.register(req.body as RegisterInput);
    return created(res, result, 'Account created');
  },

  async login(req: Request, res: Response): Promise<Response> {
    const result = await authService.login(req.body as LoginInput);
    return ok(res, result, 'Logged in');
  },
};
