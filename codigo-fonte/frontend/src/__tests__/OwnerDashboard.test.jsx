import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

let mockSummary = { state: 'success', value: null };
let mockProperties = { state: 'success', value: [] };
let mockBookings = { state: 'success', value: [] };

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ logout: vi.fn() })
}));

vi.mock('../hooks/useDashboard', () => ({
  useDashboard: () => {
    if (mockSummary.state === 'loading') {
      return { summary: null, loading: true, error: null, refetch: vi.fn() };
    }
    if (mockSummary.state === 'error') {
      return { summary: null, loading: false, error: mockSummary.error, refetch: vi.fn() };
    }
    return { summary: mockSummary.value, loading: false, error: null, refetch: vi.fn() };
  }
}));

vi.mock('../hooks/useProperties', () => ({
  useProperties: () => {
    if (mockProperties.state === 'loading') {
      return { properties: [], loading: true, error: null, refetch: vi.fn() };
    }
    if (mockProperties.state === 'error') {
      return { properties: [], loading: false, error: mockProperties.error, refetch: vi.fn() };
    }
    return { properties: mockProperties.value, loading: false, error: null, refetch: vi.fn() };
  }
}));

vi.mock('../hooks/useBookings', () => ({
  useBookings: () => {
    if (mockBookings.state === 'loading') {
      return { bookings: [], loading: true, error: null, refetch: vi.fn() };
    }
    if (mockBookings.state === 'error') {
      return { bookings: [], loading: false, error: mockBookings.error, refetch: vi.fn() };
    }
    return { bookings: mockBookings.value, loading: false, error: null, refetch: vi.fn() };
  }
}));

import OwnerDashboard from '../pages/OwnerDashboard/OwnerDashboard';

function renderDashboard() {
  return render(
    <MemoryRouter>
      <OwnerDashboard />
    </MemoryRouter>
  );
}

describe('OwnerDashboard', () => {
  beforeEach(() => {
    mockSummary = { state: 'success', value: null };
    mockProperties = { state: 'success', value: [] };
    mockBookings = { state: 'success', value: [] };
  });

  it('renderiza saudação com nome do owner', () => {
    mockSummary = {
      state: 'success',
      value: {
        owner_name: 'Maria Owner',
        properties_count: 2,
        bookings_this_month: 4,
        future_bookings: 6,
        monthly_revenue: 1500.5
      }
    };
    renderDashboard();
    expect(screen.getByText(/maria owner/i)).toBeInTheDocument();
  });

  it('renderiza estatísticas do summary', () => {
    mockSummary = {
      state: 'success',
      value: {
        owner_name: 'Maria',
        properties_count: 3,
        bookings_this_month: 7,
        future_bookings: 12,
        monthly_revenue: 2500
      }
    };
    renderDashboard();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText(/2\.500,00/)).toBeInTheDocument();
  });

  it('exibe mensagem de vazio quando não há propriedades', () => {
    renderDashboard();
    expect(screen.getByText(/nenhuma chácara cadastrada ainda/i)).toBeInTheDocument();
  });

  it('exibe mensagem de vazio quando não há agendamentos', () => {
    renderDashboard();
    expect(screen.getByText(/nenhum agendamento encontrado/i)).toBeInTheDocument();
  });

  it('renderiza propriedades quando disponíveis', () => {
    mockProperties = {
      state: 'success',
      value: [
        { id: '1', nome: 'Recanto Verde', descricao: 'Bela chácara', image_url: null }
      ]
    };
    renderDashboard();
    expect(screen.getByText('Recanto Verde')).toBeInTheDocument();
  });

  it('renderiza estado de erro quando hook retorna erro', () => {
    mockProperties = { state: 'error', error: 'Falha ao carregar propriedades' };
    renderDashboard();
    expect(screen.getByText(/falha ao carregar propriedades/i)).toBeInTheDocument();
  });

  it('renderiza loading quando propriedades estão carregando', () => {
    mockProperties = { state: 'loading' };
    renderDashboard();
    expect(screen.getAllByText(/carregando/i).length).toBeGreaterThan(0);
  });
});
