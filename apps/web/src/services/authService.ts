import type {
  IAdminCreateUserInput,
  IAdminSettings,
  IAuthUser,
  ILoginInput,
  ILoginResponse,
  IRegisterInput,
  IRegisterResponse,
  IRegistrationStatus,
  IUserAccountSummary,
  IWaitlistEntry,
} from '@storyforge/shared';
import { apiRequest, clearAuthToken, setAuthToken } from './apiClient';

export const authService = {
  getRegistrationStatus(): Promise<IRegistrationStatus> {
    return apiRequest<IRegistrationStatus>('/auth/registration-status');
  },

  async login(input: ILoginInput): Promise<ILoginResponse> {
    const res = await apiRequest<ILoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setAuthToken(res.token);
    return res;
  },

  async register(input: IRegisterInput): Promise<IRegisterResponse> {
    const res = await apiRequest<IRegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    if (!res.waitlisted) {
      setAuthToken(res.token);
    }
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

  getAdminSettings(): Promise<IAdminSettings> {
    return apiRequest<IAdminSettings>('/auth/admin/settings');
  },

  updateAdminSettings(maxUsers: number): Promise<IAdminSettings> {
    return apiRequest<IAdminSettings>('/auth/admin/settings', {
      method: 'PUT',
      body: JSON.stringify({ maxUsers }),
    });
  },

  listWaitlist(): Promise<IWaitlistEntry[]> {
    return apiRequest<IWaitlistEntry[]>('/auth/admin/waitlist');
  },

  deleteWaitlistEntry(entryId: string): Promise<{ deleted: boolean }> {
    return apiRequest<{ deleted: boolean }>(
      `/auth/admin/waitlist/${encodeURIComponent(entryId)}`,
      { method: 'DELETE' },
    );
  },

  logout(): void {
    clearAuthToken();
  },
};
