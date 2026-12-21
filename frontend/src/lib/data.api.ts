import { apiRequest } from './api';
import { DeviceResponse } from '../components/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isNullableString(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isDeviceResponse(value: unknown): value is DeviceResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (typeof value.mtl === 'number' || value.mtl === null) &&
    isNullableString(value.part_num) &&
    typeof value.description === 'string' &&
    isNullableString(value.quantity) &&
    isNullableString(value.unit) &&
    isNullableString(value.manufacturer) &&
    isNullableString(value.vendor) &&
    isNullableString(value.mxn_per_unit) &&
    isNullableString(value.usd_per_unit) &&
    isNullableString(value.total_usd) &&
    isNullableString(value.stock) &&
    isNullableString(value.comments) &&
    isNullableString(value.released_date)
  );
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

export async function getData(): Promise<DeviceResponse[]> {
  const response = await apiRequest('/devices');

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error('El servidor devolvió una respuesta inválida.');
  }

  if (!response.ok) {
    throw new Error(
      getErrorMessage(body, 'No se pudieron cargar los dispositivos.'),
    );
  }
  if (!Array.isArray(body) || !body.every(isDeviceResponse)) {
    throw new Error('La respuesta de dispositivos no tiene el formato esperado.');
  }

  return body;
}
