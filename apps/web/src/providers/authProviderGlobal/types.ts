import type { ReactNode } from 'react';
import type { IAuthUser, ILoginInput, IRegisterInput } from '@storyforge/shared';

export interface IAuthContextValue {
  user: IAuthUser | null;
  loading: boolean;
  signIn: (input: ILoginInput) => Promise<IAuthUser>;
  register: (input: IRegisterInput) => Promise<IAuthUser>;
  markHasGeminiKey: (hasKey: boolean) => void;
  signOut: () => void;
}

export interface IAuthProviderGlobalProps {
  children: ReactNode;
  initialUser?: IAuthUser | null;
}
