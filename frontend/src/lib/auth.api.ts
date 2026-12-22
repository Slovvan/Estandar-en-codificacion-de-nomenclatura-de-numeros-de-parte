import type { AuthenticatedUser, LoginResponse } from '../components/types';
import { apiRequest, setAccessToken } from './api';
import { isRecord, readJsonResponse } from './api-response';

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

export async function login(email: string, password: string): Promise<AuthenticatedUser> {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  
  const body = await readJsonResponse(
    response,
    isLoginResponse,
    response.status === 401
      ? 'No se pudo iniciar sesión. Revisa tus credenciales o el acceso de tu cuenta.'
      : 'No se pudo iniciar sesión.',
    'La respuesta de autenticación no tiene el formato esperado.',
  );

  setAccessToken(body.accessToken, body.expiresIn);
  return body.user;
}
