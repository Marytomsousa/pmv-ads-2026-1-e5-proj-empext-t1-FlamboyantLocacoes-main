import api from './client';

export const getAdminReservas = (filter = 'this_month') =>
  api.get(`/reservas/owner?filter=${filter}`).then((r) => r.data);

export const getMyBookings = () =>
  api.get('/reservas/').then((r) => r.data);

export const cancelBooking = (id) =>
  api.patch(`/reservas/${id}/cancelar`).then((r) => r.data);

export const deleteBooking = (id) =>
  api.delete(`/reservas/${id}`).then((r) => r.data);

export const createBooking = (payload) =>
  api.post('/reservas/', payload).then((r) => r.data);

export const getAdminBookings = () =>
  api.get('/admin/agendamentos').then((r) => r.data);

export const updateBookingStatus = (id, status) =>
  api.patch(`/reservas/${id}/status`, { status }).then((r) => r.data);

export const seedAdminData = () =>
  api.post('/admin/seed').then((r) => r.data);
