import api from './client';

export async function listRecipients(params = {}) {
  const { data } = await api.get('/recipients', { params });
  return data;
}

export async function createRecipient(body) {
  const { data } = await api.post('/recipients', body);
  return data;
}

export async function updateRecipient(id, body) {
  const { data } = await api.put(`/recipients/${id}`, body);
  return data;
}
