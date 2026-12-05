import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { profileService } from '@/services/profileService';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { GeminiKeyGateGlobal } from '..';

describe('GeminiKeyGateGlobal', () => {
  it('saves user personal Gemini API key and unlocks app', async () => {
    const getSpy = vi.spyOn(profileService, 'getProfile').mockResolvedValueOnce({
      id: 'user-local-1',
      displayName: 'Daniel Holanda',
      handle: '@daniel',
      bio: '',
      favoriteGenre: 'Fantasia',
      characters: [],
      preferences: {
        narrativeDensity: 'balanced',
        responseTokens: 800,
        showSuggestedActions: true,
        showEngineEvents: false,
      },
      hasGeminiApiKey: false,
    });
    const saveSpy = vi.spyOn(profileService, 'updateProfile').mockResolvedValueOnce({
      id: 'user-local-1',
      displayName: 'Daniel Holanda',
      handle: '@daniel',
      bio: '',
      favoriteGenre: 'Fantasia',
      characters: [],
      preferences: {
        narrativeDensity: 'balanced',
        responseTokens: 800,
        showSuggestedActions: true,
        showEngineEvents: false,
      },
      hasGeminiApiKey: true,
      geminiApiKeyMasked: 'AIza••••Key1',
    });

    renderWithProviders(<GeminiKeyGateGlobal />, {
      initialUser: {
        id: 'user-local-1',
        login: 'danielholanda55@gmail.com',
        displayName: 'Daniel Holanda',
        role: 'admin',
        hasGeminiApiKey: false,
      },
    });

    await userEvent.type(screen.getByLabelText('Chave da API Gemini'), 'AIzaSyMinhaChaveKey1');
    await userEvent.click(screen.getByRole('button', { name: 'Salvar chave e entrar' }));

    await waitFor(() =>
      expect(saveSpy).toHaveBeenCalledWith(
        expect.objectContaining({ geminiApiKey: 'AIzaSyMinhaChaveKey1' }),
      ),
    );
    getSpy.mockRestore();
    saveSpy.mockRestore();
  });
});
