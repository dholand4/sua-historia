export type ResponseTokenTier = 800 | 1200 | 2400 | 4000;

export type UserRole = 'admin' | 'user';

export interface IUserPreferences {
  narrativeDensity: 'concise' | 'balanced' | 'detailed';
  responseTokens?: ResponseTokenTier;
  showSuggestedActions: boolean;
  showEngineEvents: boolean;
  showNpcThoughts?: boolean;
}

export interface IPlayerCharacter {
  id: string;
  name: string;
  role: string;
  details: string;
  bio: string;
}

export interface IAuthUser {
  id: string;
  login: string;
  displayName: string;
  role?: UserRole;
  hasGeminiApiKey?: boolean;
}

export interface ILoginInput {
  login: string;
  password: string;
}

export interface IRegisterInput {
  login: string;
  password: string;
  displayName: string;
  geminiApiKey?: string;
}

export interface IAdminCreateUserInput {
  login: string;
  password: string;
  displayName: string;
  role?: UserRole;
}

export interface IUserAccountSummary {
  id: string;
  login: string;
  displayName: string;
  role: UserRole;
  hasGeminiApiKey: boolean;
  createdAt: string;
}

export interface ILoginResponse {
  token: string;
  user: IAuthUser;
}

export interface IUserProfile {
  id: string;
  displayName: string;
  handle: string;
  bio: string;
  favoriteGenre: string;
  activeCharacterId?: string;
  characters: IPlayerCharacter[];
  preferences: IUserPreferences;
  hasGeminiApiKey?: boolean;
  geminiApiKeyMasked?: string;
  /** Campo write-only ao salvar perfil (nunca retornado em texto puro pela API). */
  geminiApiKey?: string;
}
