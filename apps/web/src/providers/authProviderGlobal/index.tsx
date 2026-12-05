import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { IAuthUser, ILoginInput, IRegisterInput, IRegisterResponse } from '@storyforge/shared';
import {
  clearAuthToken,
  getAuthToken,
  setUnauthorizedHandler,
} from '@/services/apiClient';
import { authService } from '@/services/authService';
import type { IAuthContextValue, IAuthProviderGlobalProps } from './types';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<IAuthContextValue | null>(null);

export function AuthProviderGlobal({ children, initialUser }: IAuthProviderGlobalProps) {
  const hasInitial = initialUser !== undefined;
  const [user, setUser] = useState<IAuthUser | null>(hasInitial ? initialUser : null);
  const [loading, setLoading] = useState(() => !hasInitial && Boolean(getAuthToken()));

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    if (hasInitial || !getAuthToken()) return undefined;

    let active = true;
    void authService
      .me()
      .then((verifiedUser) => {
        if (active) setUser(verifiedUser);
      })
      .catch(() => {
        clearAuthToken();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasInitial]);

  const signIn = useCallback(async (input: ILoginInput): Promise<IAuthUser> => {
    const res = await authService.login(input);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(async (input: IRegisterInput): Promise<IRegisterResponse> => {
    const res = await authService.register(input);
    if (!res.waitlisted) {
      setUser(res.user);
    }
    return res;
  }, []);

  const markHasGeminiKey = useCallback((hasKey: boolean) => {
    setUser((prev) => (prev ? { ...prev, hasGeminiApiKey: hasKey } : prev));
  }, []);

  const signOut = useCallback(() => {
    authService.logout();
    setUser(null);
  }, []);

  const value = useMemo<IAuthContextValue>(
    () => ({ user, loading, signIn, register, markHasGeminiKey, signOut }),
    [user, loading, signIn, register, markHasGeminiKey, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
