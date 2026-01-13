const API_BASE = (import.meta as any).env?.VITE_API_URL || 'http://localhost:4000/api';

function getToken() {
  return localStorage.getItem('auth_token');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path: string, options: RequestInit = {}) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (options.headers) {
    Object.assign(headers, options.headers);
  }
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const text = await res.text();
  let body: any = null;
  try { body = text ? JSON.parse(text) : null; } catch (e) { body = text; }
  if (!res.ok) throw body || { error: res.statusText };
  return body;
}

export async function signup(email: string, password: string, name?: string) {
  return request('/auth/signup', { method: 'POST', body: JSON.stringify({ email, password, name }) });
}

export async function login(email: string, password: string) {
  return request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function me() {
  return request('/users/me');
}

export async function updateProfile(data: any) {
  return request('/users/me', { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteProfile() {
  return request('/users/me', { method: 'DELETE' });
}

export async function getTasks(status?: string) {
  const q = status ? `?status=${encodeURIComponent(status)}` : '';
  return request(`/tasks${q}`);
}

export async function createTask(data: any) {
  return request('/tasks', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateTask(id: number | string, data: any) {
  return request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function deleteTask(id: number | string) {
  return request(`/tasks/${id}`, { method: 'DELETE' });
}

export function setToken(t: string | null) {
  if (t) localStorage.setItem('auth_token', t); else localStorage.removeItem('auth_token');
}

export function getSavedToken() { return getToken(); }
