import type { ReactElement } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { IAuthUser } from '@storyforge/shared';
import { AuthProviderGlobal } from '@/providers/authProviderGlobal';
import { ThemeProviderGlobal } from '@/providers/themeProviderGlobal';

const DEFAULT_TEST_USER: IAuthUser = {
  id: 'user-local-1',
  login: 'danielholanda55@gmail.com',
  displayName: 'Daniel Holanda',
  role: 'admin',
  hasGeminiApiKey: true,
};

interface IRenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
  initialUser?: IAuthUser | null;
}

export function renderWithProviders(
  ui: ReactElement,
  {
    initialEntries = ['/'],
    initialUser = DEFAULT_TEST_USER,
    ...options
  }: IRenderWithProvidersOptions = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <MemoryRouter initialEntries={initialEntries}>
        <ThemeProviderGlobal>
          <AuthProviderGlobal initialUser={initialUser}>{children}</AuthProviderGlobal>
        </ThemeProviderGlobal>
      </MemoryRouter>
    ),
    ...options,
  });
}
