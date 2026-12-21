import { apiRequest, setAccessToken } from './api.ts';
import {AuthenticatedUser, LoginResponse} from '../components/types.tsx'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (!isRecord(value) || !isRecord(value.user)) {
    return false;
  }

  return (
    typeof value.accessToken === 'string' &&
    value.tokenType === 'Bearer' &&
    typeof value.expiresIn === 'number' &&
    Number.isFinite(value.expiresIn) &&
    value.expiresIn > 0 &&
    typeof value.user.id === 'number' &&
    typeof value.user.name === 'string' &&
    typeof value.user.email === 'string' &&
    typeof value.user.role === 'string'
  );
}

export async function login(email: string, password: string) {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error('El servidor devolvió una respuesta inválida.');
  }

  if (!response.ok) {
    const message = isRecord(body) ? body.message : undefined;
    throw new Error(
      response.status === 401
        ? 'No se pudo iniciar sesión. Revisa tus credenciales o el acceso de tu cuenta.'
        : typeof message === 'string'
          ? message
          : 'No se pudo iniciar sesión.',
    );
  }

  if (!isLoginResponse(body)) {
    throw new Error('La respuesta de autenticación no tiene el formato esperado.');
  }

  setAccessToken(body.accessToken, body.expiresIn);
  return body.user;
}
