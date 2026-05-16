import type { UserDTO } from '../users/users.types';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult {
  user: UserDTO;
  tokens: AuthTokens;
}
