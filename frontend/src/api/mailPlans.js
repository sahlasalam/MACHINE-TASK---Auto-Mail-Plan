import api from './client';

export async function listMailPlans() {
  const { data } = await api.get('/mail-plans');
  return data;
}

export async function getMailPlan(id) {
  const { data } = await api.get(`/mail-plans/${id}`);
  return data;
}

export async function createMailPlan(body) {
  const { data } = await api.post('/mail-plans', body);
  return data;
}

export async function updateMailPlan(id, body) {
  const { data } = await api.put(`/mail-plans/${id}`, body);
  return data;
}

export async function deleteMailPlan(id) {
  await api.delete(`/mail-plans/${id}`);
}

export async function duplicateMailPlan(id) {
  const { data } = await api.post(`/mail-plans/${id}/duplicate`);
  return data;
}

export async function triggerMailPlan(id) {
  const { data } = await api.post(`/mail-plans/${id}/trigger`);
  return data;
}
