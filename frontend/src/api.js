const baseUrl = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(baseUrl + path, {
      ...options,
      headers: { 'Content-Type': 'application/json', ...options.headers }
    });
  } catch {
    throw new Error('Cannot connect to the API. Please try again.');
  }
  let data;
  try { data = await response.json(); }
  catch { throw new Error('The API returned an unexpected response. Please try again.'); }
  if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

export const expenseApi = {
  list: () => request('/api/expenses'),
  summary: () => request('/api/summary'),
  create: record => request('/api/expenses', { method: 'POST', body: JSON.stringify(record) }),
  update: (id, record) => request('/api/expenses/' + id, { method: 'PUT', body: JSON.stringify(record) }),
  remove: id => request('/api/expenses/' + id, { method: 'DELETE' })
};
