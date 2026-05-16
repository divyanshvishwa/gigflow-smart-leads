import type { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/generateToken';
import { UnauthorizedError } from '../utils/AppError';
import type { AuthedRequest } from '../types/express';

export function authMiddleware(req: AuthedRequest, _res: Response, next: NextFunction): void {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      throw new UnauthorizedError('Missing or invalid Authorization header');
    }
    const token = header.slice('Bearer '.length).trim();
    if (!token) throw new UnauthorizedError('Missing token');

    const payload = verifyAccessToken(token);
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (err) {
    if (err instanceof UnauthorizedError) return next(err);
    next(new UnauthorizedError('Invalid or expired token'));
  }
}
