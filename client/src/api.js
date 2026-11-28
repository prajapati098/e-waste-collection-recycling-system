// Small helper for calling the Express API.
// The login token is kept in localStorage and sent with every request.
const API = '/api';

function headers() {
  const token = localStorage.getItem('ewaste_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function api(path, method = 'GET', body) {
  const res = await fetch(API + path, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Something went wrong');
  return data;
}

export function saveLogin(token, user) {
  localStorage.setItem('ewaste_token', token);
  localStorage.setItem('ewaste_user', JSON.stringify(user));
}

export function loadUser() {
  try {
    return JSON.parse(localStorage.getItem('ewaste_user'));
  } catch (e) {
    return null;
  }
}

export function logout() {
  localStorage.removeItem('ewaste_token');
  localStorage.removeItem('ewaste_user');
}
