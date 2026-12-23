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


//API responses

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isJsonValue(value: unknown): boolean {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean' ||
    (typeof value === 'number' && Number.isFinite(value))
  ) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every(isJsonValue);
  }
  if (isRecord(value)) {
    return Object.values(value).every(isJsonValue);
  }
  return false;
}

function getErrorMessage(body: unknown, fallback: string) {
  if (!isRecord(body)) {
    return fallback;
  }

  if (typeof body.message === 'string') {
    return body.message;
  }
  if (
    Array.isArray(body.message) &&
    body.message.every((message) => typeof message === 'string')
  ) {
    return body.message.join(', ');
  }

  return fallback;
}

export async function readJsonResponse<T>(
  response: Response,
  isExpected: (value: unknown) => value is T,
  errorFallback: string,
  invalidResponseMessage: string,
): Promise<T> {
  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(invalidResponseMessage);
  }

  if (!response.ok) {
    throw new Error(getErrorMessage(body, errorFallback));
  }
  if (!isExpected(body)) {
    throw new Error(invalidResponseMessage);
  }

  return body;
}

