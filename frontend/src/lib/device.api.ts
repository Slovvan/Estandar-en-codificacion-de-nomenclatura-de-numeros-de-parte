import type {
  CreateDeviceInput,
  DeleteResponse,
  DeviceResponse,
  JsonValue,
  UpdateDeviceInput,
} from '../components/types';
import { apiRequest } from './api';
import { isJsonValue, isRecord, readJsonResponse } from './api-response';

function isNullableString(value: unknown): value is string | null {
  return typeof value === 'string' || value === null;
}

function isDeviceResponse(value: unknown): value is DeviceResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    (typeof value.mtl === 'number' || value.mtl === null) &&
    isNullableString(value.type_id) &&
    isNullableString(value.part_num) &&
    isRecord(value.field_values) &&
    Object.values(value.field_values).every(isJsonValue) &&
    typeof value.description === 'string' &&
    typeof value.original_description === 'string' &&
    isNullableString(value.quantity) &&
    isNullableString(value.unit) &&
    isNullableString(value.manufacturer) &&
    isNullableString(value.vendor) &&
    isNullableString(value.mxn_per_unit) &&
    isNullableString(value.usd_per_unit) &&
    isNullableString(value.total_usd) &&
    isNullableString(value.stock) &&
    isNullableString(value.comments) &&
    isNullableString(value.released_date) &&
    typeof value.updated_by === 'number' &&
    typeof value.updated_at === 'string'
  );
}

function isDeleteResponse(value: unknown): value is DeleteResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.deleted === true
  );
}

function isDeviceCreateInput(value: CreateDeviceInput): value is CreateDeviceInput {
  return (
    typeof value.description === 'string' &&
    typeof value.originalDescription === 'string' &&
    isRecord(value.fieldValues) &&
    Object.values(value.fieldValues).every(isJsonValue)
  );
}

function isJsonObject( value: Record<string, JsonValue> ): value is Record<string, JsonValue> {
  return Object.values(value).every(isJsonValue);
}

export async function getDevices(): Promise<DeviceResponse[]> {
  const response = await apiRequest('/devices');
  return readJsonResponse(
    response,
    (value): value is DeviceResponse[] =>
      Array.isArray(value) && value.every(isDeviceResponse),
    'No se pudieron cargar los dispositivos.',
    'La respuesta de dispositivos no tiene el formato esperado.',
  );
}

export async function getDevice(id: string): Promise<DeviceResponse> {
  const response = await apiRequest(`/devices/${encodeURIComponent(id)}`);
  return readJsonResponse(
    response,
    isDeviceResponse,
    'No se pudo cargar el dispositivo.',
    'La respuesta del dispositivo no tiene el formato esperado.',
  );
}

export async function createDevice(data: CreateDeviceInput): Promise<DeviceResponse> {
  if (!isDeviceCreateInput(data) || !isJsonObject(data.fieldValues)) {
    throw new Error('Los datos del dispositivo no tienen el formato esperado.');
  }

  const response = await apiRequest('/devices', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return readJsonResponse(
    response,
    isDeviceResponse,
    'No se creó el dispositivo.',
    'La respuesta del dispositivo no tiene el formato esperado.',
  );
}

export async function updateDevice( id: string, data: UpdateDeviceInput ): Promise<DeviceResponse> {
  const response = await apiRequest(`/devices/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return readJsonResponse(
    response,
    isDeviceResponse,
    'No se pudo actualizar el dispositivo.',
    'La respuesta del dispositivo no tiene el formato esperado.',
  );
}

export async function deleteDevice( id: string ): Promise<DeleteResponse> {
  const response = await apiRequest(`/devices/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return readJsonResponse(
    response,
    isDeleteResponse,
    'No se eliminó el dispositivo.',
    'La respuesta de eliminación no tiene el formato esperado.',
  );
}
