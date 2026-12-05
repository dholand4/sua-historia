import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { sessionService } from '@/services/sessionService';
import { storyService } from '@/services/storyService';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { PlayScreen } from '..';

const renderPlayRoute = (sessionId: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/" element={<div>Tela inicial</div>} />
      <Route path="/play/:sessionId" element={<PlayScreen />} />
    </Routes>,
    { initialEntries: [`/play/${sessionId}`] },
  );

describe('PlayScreen', () => {
  let sessionId = '';

  beforeEach(async () => {
    window.localStorage.clear();
    Element.prototype.scrollIntoView = vi.fn();
    const blueprint = await storyService.generateBlueprintFromPrompt(
      'Fantasia medieval com traição na corte.',
    );
    const story = await storyService.saveDraft({
      title: 'A Praga do Sono Pálido',
      subtitle: 'Teste',
      premisePrompt: 'Fantasia medieval com traição na corte.',
      tags: ['Fantasia'],
      blueprint,
    });
    const session = await sessionService.createSession(story);
    sessionId = session.id;
  });

  it('renders scene narrative, hides menu and goes back to home on Voltar click', async () => {
    renderPlayRoute(sessionId);
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: 'A Praga do Sono Pálido' }),
      ).toBeInTheDocument(),
    );

    expect(screen.queryByLabelText('Abrir navegação')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '← Voltar' })).toBeInTheDocument();

    expect(screen.getByRole('region', { name: 'Sumário da história' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Mundo vivo' }));
    const drawer = screen.getByLabelText('Estado do mundo vivo');
    expect(within(drawer).getByText('Elena de Valen')).toBeInTheDocument();
    await userEvent.click(within(drawer).getByRole('button', { name: 'Fechar' }));

    await userEvent.click(screen.getByRole('button', { name: '← Voltar' }));
    expect(screen.getByText('Tela inicial')).toBeInTheDocument();
  });

  it('allows sending a free-text action and appends the narrative response', async () => {
    renderPlayRoute(sessionId);
    await waitFor(() =>
      expect(screen.getByLabelText('O que você faz?')).toBeInTheDocument(),
    );

    const input = screen.getByLabelText('O que você faz?');
    await userEvent.type(input, 'Quero solicitar uma audiência com o rei.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));

    await waitFor(() => expect(screen.getByText(/Os guardas da Cidadela/)).toBeInTheDocument());
  });

  it('shows optimistic action and progress status while waiting for response', async () => {
    const original = sessionService.sendAction.bind(sessionService);
    const spy = vi.spyOn(sessionService, 'sendAction').mockImplementation(
      (id, payload) =>
        new Promise((resolve) => {
          void original(id, payload).then((r) => {
            setTimeout(() => resolve(r), 30);
          });
        }),
    );

    renderPlayRoute(sessionId);
    await waitFor(() =>
      expect(screen.getByLabelText('O que você faz?')).toBeInTheDocument(),
    );

    await userEvent.type(screen.getByLabelText('O que você faz?'), 'Olho pela janela.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));

    expect(screen.getByText('Olho pela janela.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Analisando sua ação e consequências...',
    );

    spy.mockRestore();
    await waitFor(() =>
      expect(screen.queryByText('Analisando sua ação e consequências...')).not.toBeInTheDocument(),
    );
  });

  it('resets the story session back to turn 1 after confirmation', async () => {
    renderPlayRoute(sessionId);
    await waitFor(() =>
      expect(screen.getByLabelText('O que você faz?')).toBeInTheDocument(),
    );

    await userEvent.type(screen.getByLabelText('O que você faz?'), 'Quero solicitar uma audiência com o rei.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));
    await waitFor(() => expect(screen.getByText(/Os guardas da Cidadela/)).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: 'Resetar' }));
    const dialog = screen.getByRole('dialog', { name: 'Resetar história?' });
    expect(within(dialog).getByText(/Tem certeza que deseja resetar/)).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Confirmar reset' }));

    await waitFor(() =>
      expect(screen.queryByText(/Os guardas da Cidadela/)).not.toBeInTheDocument(),
    );
  });

  it('displays story stats in Mundo vivo and triggers slash commands from bar', async () => {
    const bp = await storyService.generateBlueprintFromPrompt('Campus universitário em Seul.');
    const customStory = await storyService.saveDraft({
      title: 'Teste Campus',
      subtitle: 'Com stats e comandos',
      premisePrompt: 'Vida universitária em Seul.',
      tags: ['Drama'],
      blueprint: {
        ...bp,
        stats: [
          {
            id: 'st-rep',
            name: 'Reputação',
            initialValue: 65,
            minValue: 0,
            maxValue: 100,
            description: 'Prestígio no campus.',
          },
        ],
        commands: [
          {
            id: 'cmd-rel',
            command: '/relacoes',
            description: 'Ver afinidade atual',
            prompt: 'Liste a postura dos personagens.',
          },
        ],
      },
    });
    const customSession = await sessionService.createSession(customStory);

    renderPlayRoute(customSession.id);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Mostrar comandos da história' })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Mundo vivo' }));
    const drawer = screen.getByLabelText('Estado do mundo vivo');
    expect(within(drawer).getByText('Reputação')).toBeInTheDocument();
    expect(within(drawer).getByText('65 / 100')).toBeInTheDocument();
    await userEvent.click(within(drawer).getByRole('button', { name: 'Fechar' }));

    await userEvent.click(screen.getByRole('button', { name: 'Mostrar comandos da história' }));
    await userEvent.click(screen.getByText('/relacoes'));
    expect(screen.getByLabelText('O que você faz?')).toHaveValue('/relacoes');

    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));
    await waitFor(() => expect(screen.getByText(/Comando \/relacoes ativado/)).toBeInTheDocument());
  });

  it('lets player switch response token tier (800, 1200, 2400, 4000) and forwards it on sendAction', async () => {
    const spy = vi.spyOn(sessionService, 'sendAction');

    renderPlayRoute(sessionId);
    await waitFor(() => expect(screen.getByLabelText('Tamanho da resposta')).toBeInTheDocument());

    const select = screen.getByLabelText('Tamanho da resposta') as HTMLSelectElement;
    expect(select.value).toBe('800');

    await userEvent.selectOptions(select, '2400');
    expect(select.value).toBe('2400');

    await userEvent.type(screen.getByLabelText('O que você faz?'), 'Olho em volta com calma.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith(
        sessionId,
        expect.objectContaining({
          actionText: 'Olho em volta com calma.',
          responseTokens: 2400,
        }),
        expect.any(Function),
      ),
    );
    spy.mockRestore();
  });

  it('preserves user text and shows an alert when sendAction fails, and supports undo', async () => {
    const failSpy = vi
      .spyOn(sessionService, 'sendAction')
      .mockRejectedValueOnce(new Error('Falha temporária na API'));

    renderPlayRoute(sessionId);
    await waitFor(() => expect(screen.getByLabelText('O que você faz?')).toBeInTheDocument());

    await userEvent.type(screen.getByLabelText('O que você faz?'), 'Minha fala importante.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Falha temporária na API'),
    );
    expect(screen.getByLabelText('O que você faz?')).toHaveValue('Minha fala importante.');
    failSpy.mockRestore();

    // Agora envia com sucesso e desfaz o turno
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));
    await waitFor(() => expect(screen.getByText('Minha fala importante.')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    await waitFor(() =>
      expect(screen.queryByText('Minha fala importante.')).not.toBeInTheDocument(),
    );
  });

  it('inserts newline on Enter and only sends on Ctrl+Enter', async () => {
    const spy = vi.spyOn(sessionService, 'sendAction');

    renderPlayRoute(sessionId);
    await waitFor(() => expect(screen.getByLabelText('O que você faz?')).toBeInTheDocument());

    const input = screen.getByLabelText('O que você faz?');
    await userEvent.type(input, 'Primeira linha{Enter}Segunda linha');

    expect(spy).not.toHaveBeenCalled();
    expect(input).toHaveValue('Primeira linha\nSegunda linha');

    await userEvent.keyboard('{Control>}{Enter}{/Control}');

    await waitFor(() =>
      expect(spy).toHaveBeenCalledWith(
        sessionId,
        expect.objectContaining({ actionText: 'Primeira linha\nSegunda linha' }),
        expect.any(Function),
      ),
    );
    spy.mockRestore();
  });

  it('regenerates the last narrator response and supports editing the last player action', async () => {
    const undoSpy = vi.spyOn(sessionService, 'undoLastTurn');
    const sendSpy = vi.spyOn(sessionService, 'sendAction');

    renderPlayRoute(sessionId);
    await waitFor(() => expect(screen.getByLabelText('O que você faz?')).toBeInTheDocument());

    await userEvent.type(screen.getByLabelText('O que você faz?'), 'Examino o selo real na mesa.');
    await userEvent.click(screen.getByRole('button', { name: 'Enviar ação' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Regenerar resposta' })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Regenerar resposta' }));
    await waitFor(() => expect(undoSpy).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(sendSpy).toHaveBeenCalledTimes(2));
    expect(sendSpy).toHaveBeenLastCalledWith(
      sessionId,
      expect.objectContaining({ actionText: 'Examino o selo real na mesa.' }),
      expect.any(Function),
    );

    await userEvent.click(screen.getByRole('button', { name: 'Editar última ação' }));
    await waitFor(() =>
      expect(screen.getByLabelText('O que você faz?')).toHaveValue('Examino o selo real na mesa.'),
    );

    undoSpy.mockRestore();
    sendSpy.mockRestore();
  });

  it('starts with action suggestions collapsed on narrow mobile screens and expands on tap', async () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(max-width: 560px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      renderPlayRoute(sessionId);
      const toggleBtn = await waitFor(() =>
        screen.getByRole('button', { name: /Sugestões \(\d+\)/ }),
      );
      expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');

      await userEvent.click(toggleBtn);
      expect(screen.getByRole('button', { name: 'Ocultar sugestões' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
