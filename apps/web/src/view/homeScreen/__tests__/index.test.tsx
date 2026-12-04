import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { storyService } from '@/services/storyService';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { HomeScreen } from '..';

describe('HomeScreen', () => {
  beforeEach(async () => {
    window.localStorage.clear();
    const bp1 = await storyService.generateBlueprintFromPrompt('Fantasia medieval com traição.');
    const s1 = await storyService.saveDraft({
      title: 'A Praga do Sono Pálido',
      subtitle: 'Intriga na corte.',
      premisePrompt: 'Fantasia medieval com traição.',
      tags: ['Fantasia'],
      blueprint: bp1,
    });
    await storyService.publishStory(s1.id);

    const bp2 = await storyService.generateBlueprintFromPrompt('Estação espacial em órbita.');
    await storyService.saveDraft({
      title: 'Rascunho Secreto',
      subtitle: 'Ainda não publicada.',
      premisePrompt: 'Estação espacial em órbita.',
      tags: ['Sci-Fi'],
      blueprint: bp2,
    });
  });

  it('lists only published stories and opens chat when clicking a card', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/" element={<HomeScreen />} />
        <Route path="/play/:sessionId" element={<div>Chat aberto</div>} />
      </Routes>,
    );

    await waitFor(() =>
      expect(screen.getAllByText('A Praga do Sono Pálido').length).toBeGreaterThanOrEqual(1),
    );
    expect(screen.queryByText('Rascunho Secreto')).not.toBeInTheDocument();

    const cards = screen.getAllByText('A Praga do Sono Pálido');
    await userEvent.click(cards[cards.length - 1]);
    await waitFor(() => expect(screen.getByText('Chat aberto')).toBeInTheDocument());
  });
});
