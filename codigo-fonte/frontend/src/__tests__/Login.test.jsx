import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

const mockLogin = vi.fn();
const mockNavigate = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ login: mockLogin })
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock('../img/fundo-login.png', () => ({ default: 'fundo-login.png' }));

import Login from '../login/Login';

function renderLogin() {
  return render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );
}

describe('Login', () => {
  beforeEach(() => {
    mockLogin.mockReset();
    mockNavigate.mockReset();
  });

  it('renderiza campos de email e senha', () => {
    renderLogin();
    expect(screen.getByPlaceholderText(/seuemail@exemplo\.com/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText('********')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /acessar/i })).toBeInTheDocument();
  });

  it('renderiza link de cadastro e recuperar senha', () => {
    renderLogin();
    expect(screen.getByRole('link', { name: /cadastre-se/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /esqueceu a senha/i })).toBeInTheDocument();
  });

  it('alterna entre tabs cliente e proprietario', async () => {
    const user = userEvent.setup();
    renderLogin();
    const tabOwner = screen.getByRole('button', { name: /login proprietário/i });
    await user.click(tabOwner);
    expect(tabOwner).toHaveClass('active');
  });

  it('submete o formulário e navega para /dashboard quando perfil cliente', async () => {
    mockLogin.mockResolvedValueOnce({ perfil: 'cliente' });
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText(/seuemail@exemplo\.com/i), 'cliente@teste.com');
    await user.type(screen.getByPlaceholderText('********'), 'senha1234');
    await user.click(screen.getByRole('button', { name: /acessar/i }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith('cliente@teste.com', 'senha1234');
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });
  });

  it('redireciona owner para /owner/dashboard', async () => {
    mockLogin.mockResolvedValueOnce({ perfil: 'owner' });
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText(/seuemail@exemplo\.com/i), 'owner@teste.com');
    await user.type(screen.getByPlaceholderText('********'), 'senha1234');
    await user.click(screen.getByRole('button', { name: /acessar/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/owner/dashboard');
    });
  });

  it('redireciona admin para /admin/painel', async () => {
    mockLogin.mockResolvedValueOnce({ perfil: 'admin' });
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText(/seuemail@exemplo\.com/i), 'admin@teste.com');
    await user.type(screen.getByPlaceholderText('********'), 'senha1234');
    await user.click(screen.getByRole('button', { name: /acessar/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/admin/painel');
    });
  });

  it('exibe erro quando login falha', async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { detail: 'Credenciais inválidas' } }
    });
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText(/seuemail@exemplo\.com/i), 'x@y.com');
    await user.type(screen.getByPlaceholderText('********'), 'senha1234');
    await user.click(screen.getByRole('button', { name: /acessar/i }));

    expect(await screen.findByText(/credenciais inválidas/i)).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('alterna visibilidade da senha', async () => {
    const user = userEvent.setup();
    renderLogin();
    const senhaInput = screen.getByPlaceholderText('********');
    expect(senhaInput).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /mostrar/i }));
    expect(senhaInput).toHaveAttribute('type', 'text');
  });
});
