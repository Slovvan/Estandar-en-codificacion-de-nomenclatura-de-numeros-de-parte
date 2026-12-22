/// <reference types="vite/client" />

export const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/+$/, '') || 'http://localhost:3000';

let accessToken: string | null = null;
let tokenExpiresAt = 0;

export function setAccessToken(token: string, expiresIn: number) {
  accessToken = token;
  tokenExpiresAt = Date.now() + expiresIn * 1000;
}

export function getAccessToken() {
  if (!accessToken || Date.now() >= tokenExpiresAt) {
    return null;
  }

  return accessToken;
}

export function clearAccessToken() {
  accessToken = null;
  tokenExpiresAt = 0;
  window.dispatchEvent(new Event('auth:expired'));
}

export async function apiRequest(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  const token = getAccessToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...init,
      headers,
    });
  } catch {
    throw new Error('No fue posible conectar con el servidor. Intenta de nuevo.');
  }

  if (response.status === 401) {
    clearAccessToken();
  }

  return response;
}
