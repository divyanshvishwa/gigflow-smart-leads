import { api } from '@/services/api';
import type { ApiSuccess } from '@/types/api';
import type { AuthResult, User } from '@/types/auth';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authAPI = {
  async register(payload: RegisterPayload): Promise<AuthResult> {
    const { data } = await api.post<ApiSuccess<AuthResult>>('/auth/register', payload);
    return data.data;
  },
  async login(payload: LoginPayload): Promise<AuthResult> {
    const { data } = await api.post<ApiSuccess<AuthResult>>('/auth/login', payload);
    return data.data;
  },
  async me(): Promise<User> {
    const { data } = await api.get<ApiSuccess<User>>('/auth/me');
    return data.data;
  },
};
