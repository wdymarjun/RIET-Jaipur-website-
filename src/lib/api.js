const API_BASE = '/api';

export function getStoredToken() {
  return localStorage.getItem('riet_token') || '';
}

export function setStoredAuth(token, user) {
  if (token) localStorage.setItem('riet_token', token);
  else localStorage.removeItem('riet_token');
  if (user) localStorage.setItem('riet_user', JSON.stringify(user));
  else localStorage.removeItem('riet_user');
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('riet_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function apiRequest(path, { method = 'GET', body = null, token = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const activeToken = token ?? getStoredToken();
  if (activeToken) headers.Authorization = `Bearer ${activeToken}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const payload = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
  if (!res.ok || !payload.ok) {
    throw new Error(payload.error || `Request failed (${res.status})`);
  }
  return payload;
}

export function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}
