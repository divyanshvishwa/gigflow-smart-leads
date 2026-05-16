import { usersRepository } from '../users/users.repository';

// Auth module currently delegates persistence to the users repository.
// Kept as a separate layer to allow future expansion (refresh token store, sessions, etc.).
export const authRepository = {
  findUserByEmail: usersRepository.findByEmail,
  createUser: usersRepository.create,
  emailExists: usersRepository.exists,
};
