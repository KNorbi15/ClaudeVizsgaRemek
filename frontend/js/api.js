// A REST API hívásának egyetlen helye. Minden oldal ezt használja.
// - JSON-t küld és fogad
// - adatmódosító kéréseknél elküldi a CSRF tokent az X-CSRF-Token fejlécben
// - hiba esetén ApiError-t dob a szerver hibaüzenetével

export class ApiError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// A CSRF token a szerver által beállított rh_csrf cookie-ban van.
function readCookie(name) {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

async function ensureCsrfToken() {
  let token = readCookie('rh_csrf');
  if (!token) {
    const response = await fetch('/api/auth/csrf', { credentials: 'same-origin' });
    token = (await response.json()).data.csrfToken;
  }
  return token;
}

async function request(method, path, body) {
  const headers = { Accept: 'application/json' };
  const options = { method, headers, credentials: 'same-origin' };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  if (method !== 'GET') {
    headers['X-CSRF-Token'] = await ensureCsrfToken();
  }

  let response;
  try {
    response = await fetch(`/api${path}`, options);
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'A szerver nem érhető el. Ellenőrizd az internetkapcsolatot!');
  }

  if (response.status === 204) {
    return null;
  }
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    const error = payload?.error || {};
    throw new ApiError(response.status, error.code || 'UNKNOWN', error.message || 'Ismeretlen hiba történt.', error.details || []);
  }
  return payload.data;
}

// Lekérdezési paraméterek összeállítása (az üres értékeket kihagyja).
export function toQuery(params) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, value);
    }
  }
  const text = query.toString();
  return text ? `?${text}` : '';
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body = {}) => request('POST', path, body),
  put: (path, body = {}) => request('PUT', path, body),
  patch: (path, body = {}) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
};
