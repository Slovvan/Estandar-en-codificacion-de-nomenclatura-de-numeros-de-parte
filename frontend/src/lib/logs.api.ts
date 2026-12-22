import type { LogResponse } from '../components/types';
import { apiRequest } from './api';
import { isJsonValue, isRecord, readJsonResponse } from './api-response';

function isLogResponse(value: unknown): value is LogResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.createdAt === 'string' &&
    typeof value.user_id === 'number' &&
    typeof value.entity === 'string' &&
    typeof value.entity_id === 'string' &&
    typeof value.action === 'string' &&
    (value.old_data === null || isJsonValue(value.old_data)) &&
    (value.new_data === null || isJsonValue(value.new_data))
  );
}

export async function getLogs(): Promise<LogResponse[]> {
  const response = await apiRequest('/logs');
  return readJsonResponse(
    response,
    (value): value is LogResponse[] =>
      Array.isArray(value) && value.every(isLogResponse),
    'No se pudieron cargar los logs.',
    'La respuesta de logs no tiene el formato esperado.',
  );
}

export async function getLog(id: string): Promise<LogResponse | null> {
  const response = await apiRequest(`/logs/${encodeURIComponent(id)}`);
  return readJsonResponse(
    response,
    (value): value is LogResponse | null =>
      value === null || isLogResponse(value),
    'No se pudo cargar el log.',
    'La respuesta del log no tiene el formato esperado.',
  );
}

export async function getLogsByUser(userId: number): Promise<LogResponse[]> {
  const response = await apiRequest(`/logs/user/${userId}`);
  return readJsonResponse(
    response,
    (value): value is LogResponse[] =>
      Array.isArray(value) && value.every(isLogResponse),
    'No se pudieron cargar los logs del usuario.',
    'La respuesta de logs no tiene el formato esperado.',
  );
}
