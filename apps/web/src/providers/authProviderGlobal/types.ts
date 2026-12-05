import type { ReactNode } from 'react';
import type { IAuthUser, ILoginInput, IRegisterInput, IRegisterResponse } from '@storyforge/shared';

export interface IAuthContextValue {
  user: IAuthUser | null;
  loading: boolean;
  signIn: (input: ILoginInput) => Promise<IAuthUser>;
  register: (input: IRegisterInput) => Promise<IRegisterResponse>;
  markHasGeminiKey: (hasKey: boolean) => void;
  signOut: () => void;
}

export interface IAuthProviderGlobalProps {
  children: ReactNode;
  initialUser?: IAuthUser | null;
}
