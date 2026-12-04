import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { storyService } from '@/services/storyService';
import { createEmptyBlueprint } from '@/utils/createEmptyBlueprint';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { StoryBuilderScreen } from '..';

describe('StoryBuilderScreen', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('lists existing stories and deletes one without error', async () => {
    await storyService.saveDraft({
      title: 'História Antiga',
      subtitle: 'Teste exclusão',
      premisePrompt: '',
      tags: [],
      blueprint: { ...createEmptyBlueprint(), genre: 'Drama' },
    });

    renderWithProviders(<StoryBuilderScreen />);
    await waitFor(() => expect(screen.getByText('História Antiga')).toBeInTheDocument());

    await userEvent.click(screen.getByRole('button', { name: 'Excluir' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar exclusão' }));
    await waitFor(() => expect(screen.queryByText('História Antiga')).not.toBeInTheDocument());
  });

  it('renders OOC-inspired stepper with spacious inputs, characters, stats, keywords and commands', async () => {
    renderWithProviders(<StoryBuilderScreen />);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '+ Nova história' })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: '+ Nova história' }));
    await waitFor(() => expect(screen.getByRole('dialog')).toBeInTheDocument());

    // Passo 1: Perfil vazio
    expect(screen.getByLabelText(/Título da história/)).toHaveValue('');
    expect(screen.getByLabelText(/Gênero e categorias/)).toHaveValue('');
    expect(screen.queryByRole('button', { name: /Gerar blueprint/i })).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/Título da história/), 'Minha História');
    await userEvent.type(screen.getByLabelText(/Apresentação em uma linha/), 'Drama no campus.');
    await userEvent.click(screen.getByRole('button', { name: 'Drama' }));
    expect(screen.getByLabelText(/Gênero e categorias/)).toHaveValue('Drama');

    // Upload de capa simulado
    const file = new File(['fake-image-bytes'], 'capa.png', { type: 'image/png' });
    await userEvent.upload(screen.getByLabelText('Selecionar imagem de capa'), file);
    await waitFor(() => expect(screen.getByAltText('Prévia da capa')).toBeInTheDocument());

    // Passo 2: Configurações Básicas via botão Próximo
    await userEvent.click(screen.getByRole('button', { name: 'Próximo →' }));
    await userEvent.type(screen.getByLabelText(/Premissa e diretrizes/), 'Universidade em Seul.');

    // Passo 3: Abertura
    await userEvent.click(screen.getByRole('tab', { name: /Abertura/ }));
    await userEvent.type(screen.getByLabelText(/Cena \/ gatilho inicial/), 'Fila do refeitório.');

    // Passo 4: Personagens & Locais
    await userEvent.click(screen.getByRole('tab', { name: /Personagens/ }));
    await userEvent.click(screen.getByRole('button', { name: '+ Personagem' }));
    await userEvent.type(screen.getByLabelText('Nome do personagem 1'), 'Clara');
    await userEvent.click(screen.getByRole('button', { name: '+ Local' }));
    await userEvent.type(screen.getByLabelText('Nome do local 1'), 'Biblioteca Central');

    // Passo 5: Atributos
    await userEvent.click(screen.getByRole('tab', { name: /Atributos/ }));
    await userEvent.click(screen.getByRole('button', { name: '+ Atributo' }));
    await userEvent.type(screen.getByLabelText('Nome do atributo 1'), 'Reputação');

    // Passo 6: Livro-Chave
    await userEvent.click(screen.getByRole('tab', { name: /Livro-Chave/ }));
    await userEvent.click(screen.getByRole('button', { name: '+ Entrada' }));
    await userEvent.type(screen.getByLabelText('Título do verbete 1'), 'CampusTalk');
    await userEvent.type(screen.getByLabelText('Palavras-chave do verbete 1'), 'boato, fórum');

    // Passo 7: Comandos /
    await userEvent.click(screen.getByRole('tab', { name: /Comandos/ }));
    await userEvent.click(screen.getByRole('button', { name: '+ Comando' }));
    await userEvent.type(screen.getByLabelText('Comando 1'), 'relacoes');
    expect(screen.getByLabelText('Comando 1')).toHaveValue('/relacoes');

    await userEvent.click(screen.getByRole('button', { name: 'Publicar' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('publicada'));
  }, 15000);

  it('generates story structure with AI from the premise step', async () => {
    renderWithProviders(<StoryBuilderScreen />);
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '+ Nova história' })).toBeInTheDocument(),
    );

    await userEvent.click(screen.getByRole('button', { name: '+ Nova história' }));
    await userEvent.click(screen.getByRole('tab', { name: /Config\. Básicas/ }));
    await userEvent.type(
      screen.getByLabelText(/Premissa e diretrizes/),
      'Uma estação espacial sofre uma falha de oxigênio em órbita.',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Gerar estrutura com IA' }));
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Estrutura gerada pela IA'),
    );
  });
});
