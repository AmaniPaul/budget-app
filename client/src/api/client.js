async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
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
