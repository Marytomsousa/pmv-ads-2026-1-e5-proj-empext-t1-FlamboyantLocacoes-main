import api from './client';

const onlyDigits = (value) => (value ? String(value).replace(/\D/g, '') : value);

export const login = async (email, senha) => {
  const { data } = await api.post('/auth/login', { email, senha });
  if (!data?.user) {
    throw new Error('Resposta de login inválida');
  }
  return data;
};

export const register = async ({ nome, email, cpf, telefone, senha, perfil = 'cliente' }) => {
  const { data } = await api.post('/auth/cadastro', {
    nome,
    email,
    cpf: onlyDigits(cpf),
    telefone: onlyDigits(telefone),
    senha,
    perfil,
  });
  return data;
};

export const getMe = () => api.get('/auth/me').then((r) => r.data);

export const logout = async () => {
  try {
    await api.post('/auth/logout');
  } catch {
    /* noop */
  }
};

export const forgotPassword = (email) =>
  api.post('/auth/forgot-password', { email }).then((r) => r.data);

export const resetPassword = (token, nova_senha) =>
  api.post('/auth/reset-password', { token, nova_senha }).then((r) => r.data);

export const updateProfile = ({ nome, telefone }) =>
  api.put('/usuarios/me', { nome, telefone: onlyDigits(telefone) }).then((r) => r.data);

export const deleteAccount = () => api.delete('/usuarios/me').then((r) => r.data);
