import type { Response, NextFunction } from 'express';
import { ForbiddenError, UnauthorizedError } from '../utils/AppError';
import type { AuthedRequest } from '../types/express';
import type { UserRole } from '../types/roles';

export function requireRole(...allowed: UserRole[]) {
  return (req: AuthedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) return next(new UnauthorizedError());
    if (!allowed.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient role permissions'));
    }
    next();
  };
}
