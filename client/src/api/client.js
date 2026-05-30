const TOKEN_KEY = 'budget_app_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error ?? `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const api = {
  register: (body) =>
    request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/api/auth/me'),
  getSummary: (month) => request(`/api/summary?month=${month}`),
  getCategories: () => request('/api/categories'),
  getTransactions: (month) => request(`/api/transactions?month=${month}`),
  createTransaction: (body) =>
    request('/api/transactions', { method: 'POST', body: JSON.stringify(body) }),
  deleteTransaction: (id) => request(`/api/transactions/${id}`, { method: 'DELETE' }),
  getSavingsAccounts: () => request('/api/savings-accounts'),
  createSavingsAccount: (body) =>
    request('/api/savings-accounts', { method: 'POST', body: JSON.stringify(body) }),
  deleteSavingsAccount: (id) =>
    request(`/api/savings-accounts/${id}`, { method: 'DELETE' }),
  createSavingsMovement: (accountId, body) =>
    request(`/api/savings-accounts/${accountId}/movements`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  getSubscriptions: () => request('/api/subscriptions'),
  createSubscription: (body) =>
    request('/api/subscriptions', { method: 'POST', body: JSON.stringify(body) }),
  updateSubscription: (id, body) =>
    request(`/api/subscriptions/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteSubscription: (id) =>
    request(`/api/subscriptions/${id}`, { method: 'DELETE' }),
};
