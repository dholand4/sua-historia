import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { authService } from '@/services/authService';
import { renderWithProviders } from '@/utils/test/renderWithProviders';
import { LoginScreen } from '..';

describe('LoginScreen', () => {
  it('authenticates user by email and navigates to home', async () => {
    const loginSpy = vi.spyOn(authService, 'login').mockResolvedValueOnce({
      token: 'fake-token',
      user: {
        id: 'user-local-1',
        login: 'danielholanda55@gmail.com',
        displayName: 'Daniel Holanda',
        role: 'admin',
        hasGeminiApiKey: true,
      },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/" element={<div>Catálogo de Histórias</div>} />
      </Routes>,
      { initialEntries: ['/login'], initialUser: null },
    );

    await userEvent.type(screen.getByLabelText('E-mail'), 'danielholanda55@gmail.com');
    await userEvent.type(screen.getByLabelText('Senha'), '123456');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() =>
      expect(screen.getByText('Catálogo de Histórias')).toBeInTheDocument(),
    );
    expect(loginSpy).toHaveBeenCalledWith({
      login: 'danielholanda55@gmail.com',
      password: '123456',
    });
    loginSpy.mockRestore();
  });

  it('registers a new user account in the database via Criar conta tab', async () => {
    const statusSpy = vi.spyOn(authService, 'getRegistrationStatus').mockResolvedValueOnce({
      maxUsers: 2,
      currentUsers: 1,
      slotsAvailable: 1,
      isFull: false,
    });
    const registerSpy = vi.spyOn(authService, 'register').mockResolvedValueOnce({
      waitlisted: false,
      token: 'new-user-token',
      user: {
        id: 'user-new-1',
        login: 'novo@exemplo.com',
        displayName: 'Novo Jogador',
        role: 'user',
        hasGeminiApiKey: true,
      },
    });

    renderWithProviders(
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/" element={<div>Catálogo de Histórias</div>} />
      </Routes>,
      { initialEntries: ['/login'], initialUser: null },
    );

    await userEvent.click(screen.getByRole('tab', { name: 'Criar conta' }));
    await userEvent.type(screen.getByLabelText('Nome de exibição'), 'Novo Jogador');
    await userEvent.type(screen.getByLabelText('E-mail'), 'novo@exemplo.com');
    await userEvent.type(screen.getByLabelText('Senha'), 'senha123');
    await userEvent.type(
      screen.getByLabelText('Chave da API Gemini (opcional agora)'),
      'AIzaSyMinhaChave',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Criar conta' }));

    await waitFor(() =>
      expect(screen.getByText('Catálogo de Histórias')).toBeInTheDocument(),
    );
    expect(registerSpy).toHaveBeenCalledWith({
      displayName: 'Novo Jogador',
      login: 'novo@exemplo.com',
      password: 'senha123',
      geminiApiKey: 'AIzaSyMinhaChave',
    });
    statusSpy.mockRestore();
    registerSpy.mockRestore();
  });

  it('places extra signups on the waitlist when max users limit is reached', async () => {
    const statusSpy = vi.spyOn(authService, 'getRegistrationStatus').mockResolvedValueOnce({
      maxUsers: 2,
      currentUsers: 2,
      slotsAvailable: 0,
      isFull: true,
    });
    const registerSpy = vi.spyOn(authService, 'register').mockResolvedValueOnce({
      waitlisted: true,
      position: 1,
      maxUsers: 2,
      message: 'As 2 vagas disponíveis já estão preenchidas no momento. Seu cadastro entrou na fila de espera.',
    });

    renderWithProviders(<LoginScreen />, { initialUser: null });

    await userEvent.click(screen.getByRole('tab', { name: 'Criar conta' }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Entrar na fila de espera' })).toBeInTheDocument(),
    );

    await userEvent.type(screen.getByLabelText('Nome de exibição'), 'Terceiro Jogador');
    await userEvent.type(screen.getByLabelText('E-mail'), 'terceiro@exemplo.com');
    await userEvent.type(screen.getByLabelText('Senha'), 'senha123');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na fila de espera' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Fila de espera · Posição #1'),
    );
    statusSpy.mockRestore();
    registerSpy.mockRestore();
  });

  it('shows error message when credentials are invalid', async () => {
    const loginSpy = vi
      .spyOn(authService, 'login')
      .mockRejectedValueOnce(new Error('E-mail ou senha inválidos.'));

    renderWithProviders(<LoginScreen />, { initialUser: null });

    await userEvent.type(screen.getByLabelText('E-mail'), 'errado@exemplo.com');
    await userEvent.type(screen.getByLabelText('Senha'), 'errada');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('E-mail ou senha inválidos.'),
    );
    loginSpy.mockRestore();
  });
});
