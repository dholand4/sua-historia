import type {
  IAdminCreateUserInput,
  IAuthUser,
  ILoginInput,
  ILoginResponse,
  IRegisterInput,
  IUserAccountSummary,
} from '@storyforge/shared';
import { apiRequest, clearAuthToken, setAuthToken } from './apiClient';

export const authService = {
  async login(input: ILoginInput): Promise<ILoginResponse> {
    const res = await apiRequest<ILoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setAuthToken(res.token);
    return res;
  },

  async register(input: IRegisterInput): Promise<ILoginResponse> {
    const res = await apiRequest<ILoginResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setAuthToken(res.token);
    return res;
  },

  async me(): Promise<IAuthUser> {
    const res = await apiRequest<{ user: IAuthUser }>('/auth/me');
    return res.user;
  },

  listUsers(): Promise<IUserAccountSummary[]> {
    return apiRequest<IUserAccountSummary[]>('/auth/users');
  },

  createUser(input: IAdminCreateUserInput): Promise<IUserAccountSummary> {
    return apiRequest<IUserAccountSummary>('/auth/users', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  deleteUser(userId: string): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(`/auth/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
  },

  logout(): void {
    clearAuthToken();
  },
};
