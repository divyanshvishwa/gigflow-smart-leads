import { ConflictError, UnauthorizedError } from '../../common/utils/AppError';
import { comparePassword, hashPassword } from '../../common/utils/hashPassword';
import { signAccessToken, signRefreshToken } from '../../common/utils/generateToken';
import { usersService } from '../users/users.service';
import { authRepository } from './auth.repository';
import type { LoginInput, RegisterInput } from './auth.validation';
import type { AuthResult } from './auth.types';

export const authService = {
  async register(input: RegisterInput): Promise<AuthResult> {
    const exists = await authRepository.emailExists(input.email);
    if (exists) throw new ConflictError('Email is already registered');

    const password = await hashPassword(input.password);
    const user = await authRepository.createUser({
      name: input.name,
      email: input.email,
      password,
      role: input.role ?? 'sales',
    });

    const dto = usersService.toDTO(user);
    const tokens = {
      accessToken: signAccessToken(dto.id, dto.role),
      refreshToken: signRefreshToken(dto.id),
    };
    return { user: dto, tokens };
  },

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await authRepository.findUserByEmail(input.email);
    if (!user) throw new UnauthorizedError('Invalid credentials');

    const valid = await comparePassword(input.password, user.password);
    if (!valid) throw new UnauthorizedError('Invalid credentials');

    const dto = usersService.toDTO(user);
    const tokens = {
      accessToken: signAccessToken(dto.id, dto.role),
      refreshToken: signRefreshToken(dto.id),
    };
    return { user: dto, tokens };
  },
};
