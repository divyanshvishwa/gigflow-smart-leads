import type { Response } from 'express';
import { ok } from '../../common/utils/apiResponse';
import { usersService } from './users.service';
import { UnauthorizedError } from '../../common/utils/AppError';
import type { AuthedRequest } from '../../common/types/express';

export const usersController = {
  async me(req: AuthedRequest, res: Response): Promise<Response> {
    if (!req.user) throw new UnauthorizedError();
    const user = await usersService.getById(req.user.id);
    return ok(res, user, 'Current user');
  },
};
