import type { Request } from 'express';
import type { UserRole } from './roles';

export interface AuthUser {
  id: string;
  role: UserRole;
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
}
