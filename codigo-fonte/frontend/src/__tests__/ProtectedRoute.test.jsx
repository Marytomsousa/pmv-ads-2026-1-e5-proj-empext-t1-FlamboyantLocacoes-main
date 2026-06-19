import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

let mockAuthState = { isAuthenticated: false, loading: false };

vi.mock('../context/AuthContext', () => ({
  useAuth: () => mockAuthState
}));

import ProtectedRoute from '../components/ProtectedRoute';

function renderWithRouter(initialPath = '/private') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/private"
          element={
            <ProtectedRoute>
              <div>Conteúdo Privado</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>Tela de Login</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    mockAuthState = { isAuthenticated: false, loading: false };
  });

  it('exibe estado de carregamento quando loading=true', () => {
    mockAuthState = { isAuthenticated: false, loading: true };
    renderWithRouter();
    expect(screen.getByText(/carregando/i)).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo Privado')).not.toBeInTheDocument();
  });

  it('redireciona para /login quando não autenticado', () => {
    mockAuthState = { isAuthenticated: false, loading: false };
    renderWithRouter();
    expect(screen.getByText('Tela de Login')).toBeInTheDocument();
    expect(screen.queryByText('Conteúdo Privado')).not.toBeInTheDocument();
  });

  it('renderiza children quando autenticado', () => {
    mockAuthState = { isAuthenticated: true, loading: false };
    renderWithRouter();
    expect(screen.getByText('Conteúdo Privado')).toBeInTheDocument();
    expect(screen.queryByText('Tela de Login')).not.toBeInTheDocument();
  });
});
