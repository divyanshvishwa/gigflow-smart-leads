import { UserModel, type UserHydrated } from './users.model';
import type { CreateUserInput } from './users.types';

export const usersRepository = {
  findByEmail(email: string): Promise<UserHydrated | null> {
    return UserModel.findOne({ email: email.toLowerCase() }).select('+password').exec();
  },

  findById(id: string): Promise<UserHydrated | null> {
    return UserModel.findById(id).exec();
  },

  create(input: CreateUserInput & { password: string }): Promise<UserHydrated> {
    return UserModel.create(input);
  },

  exists(email: string): Promise<boolean> {
    return UserModel.exists({ email: email.toLowerCase() }).then(Boolean);
  },
};
