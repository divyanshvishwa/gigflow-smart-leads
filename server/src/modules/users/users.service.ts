import { NotFoundError } from '../../common/utils/AppError';
import { usersRepository } from './users.repository';
import type { UserDTO } from './users.types';
import type { UserHydrated } from './users.model';

function toDTO(user: UserHydrated): UserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export const usersService = {
  async getById(id: string): Promise<UserDTO> {
    const user = await usersRepository.findById(id);
    if (!user) throw new NotFoundError('User not found');
    return toDTO(user);
  },
  toDTO,
};
