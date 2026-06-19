// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import MyBookings from '../pages/MyBookings/MyBookings';

const mockGetMyBookings = vi.fn();
const mockCancelBooking = vi.fn();
const mockDeleteBooking = vi.fn();

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { nome: 'Maria Cliente' },
    logout: vi.fn()
  })
}));

vi.mock('../api/bookings', () => ({
  getMyBookings: () => mockGetMyBookings(),
  cancelBooking: (...args) => mockCancelBooking(...args),
  deleteBooking: (...args) => mockDeleteBooking(...args)
}));

vi.mock('../api/properties', () => ({
  getProperty: vi.fn((id) => Promise.resolve(
    id === 'ch-1'
      ? { nome: 'Recanto 1', preco_diaria: 500, capacidade: 5, taxa_limpeza: 250 }
      : { nome: 'Recanto 2', preco_diaria: 300, capacidade: 5, taxa_limpeza: 100 }
  ))
}));

vi.mock('../components/Sidebar/Sidebar', () => ({
  default: () => <aside data-testid="sidebar" />
}));

vi.mock('react-icons/ri', () => ({
  RiDashboardLine: () => null,
  RiCalendarLine: () => null,
  RiUserLine: () => null,
  RiFileTextLine: () => null
}));

describe('MyBookings', () => {
  beforeEach(() => {
    mockGetMyBookings.mockReset();
    mockCancelBooking.mockReset();
    mockDeleteBooking.mockReset();
    mockGetMyBookings.mockResolvedValue([
      {
        id: '1',
        status: 'pendente',
        chacara_id: 'ch-1',
        data_inicio: '2026-06-10',
        data_fim: '2026-06-12',
        valor_total: 500
      },
      {
        id: '2',
        status: 'cancelada',
        chacara_id: 'ch-2',
        data_inicio: '2026-07-01',
        data_fim: '2026-07-03',
        valor_total: 700
      }
    ]);
    mockDeleteBooking.mockResolvedValue(undefined);
  });

  it('mostra o X somente para reservas canceladas', async () => {
    render(
      <MemoryRouter>
        <MyBookings />
      </MemoryRouter>
    );

    expect(await screen.findByText('Recanto 1')).toBeInTheDocument();
    expect(await screen.findByText('Recanto 2')).toBeInTheDocument();
    expect(screen.getByText('R$ 1.250,00')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /contrato/i })).toHaveLength(2);
    expect(screen.getAllByLabelText(/remover reserva cancelada do dashboard/i)).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /remover reserva do dashboard/i })).not.toBeInTheDocument();
  });
});
