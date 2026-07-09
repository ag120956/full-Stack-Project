const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  signup: (payload) => request('/auth/signup', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  googleLogin: (credential) => request('/auth/google', { method: 'POST', body: { credential } }),
  me: (token) => request('/auth/me', { token }),

  getLogs: (token, date) => request(`/logs?date=${date}`, { token }),
  addLog: (token, payload) => request('/logs', { method: 'POST', body: payload, token }),
  deleteLog: (token, id) => request(`/logs/${id}`, { method: 'DELETE', token }),
  getSummary: (token, date) => request(`/logs/summary/day?date=${date}`, { token }),

  getGoals: (token) => request('/goals', { token }),
  updateGoals: (token, payload) => request('/goals', { method: 'PUT', body: payload, token }),
};
