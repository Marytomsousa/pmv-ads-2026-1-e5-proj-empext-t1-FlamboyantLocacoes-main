import api from './client';

export const getMyProperties = () =>
  api.get('/chacaras/my-properties').then((r) => r.data);

export const getAllProperties = () =>
  api.get('/chacaras/').then((r) => r.data);

export const getProperty = (id) =>
  api.get(`/chacaras/${id}`).then((r) => r.data);

export const createProperty = (data) =>
  api.post('/chacaras/', data).then((r) => r.data);

export const updateProperty = (id, data) =>
  api.put(`/chacaras/${id}`, data).then((r) => r.data);

export const deleteProperty = (id) =>
  api.delete(`/chacaras/${id}`);

export const uploadPropertyPhoto = async (id, file) => {
  const form = new FormData();
  form.append('file', file);
  const r = await api.post(`/chacaras/${id}/fotos`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return r.data;
};

export const setPhotoCapa = (chacaraId, fotoId) =>
  api.patch(`/chacaras/${chacaraId}/fotos/${fotoId}/capa`);

export const deletePropertyPhoto = (chacaraId, fotoId) =>
  api.delete(`/chacaras/${chacaraId}/fotos/${fotoId}`);

export const updateAvailability = (id, datas, bloqueado) =>
  api.post(`/chacaras/${id}/disponibilidade`, { datas, bloqueado });

export const getUnavailableDates = (id) =>
  api.get(`/chacaras/${id}/indisponibilidades`).then((r) => r.data).catch(() => []);
