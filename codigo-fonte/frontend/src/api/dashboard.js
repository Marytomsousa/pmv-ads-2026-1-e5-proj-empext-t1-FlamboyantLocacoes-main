import api from './client';

export const getAdminDashboard = () =>
  api.get('/admin/painel').then((r) => r.data);

export const getCustomerDashboard = () =>
  api.get('/customer/dashboard').then((r) => r.data);

export const getSummary = () => getAdminDashboard();
