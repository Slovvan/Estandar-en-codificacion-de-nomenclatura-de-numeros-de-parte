import { apiRequest } from './api';
import { isRecord, readJsonResponse } from './api-response';
import { ImportDevicesResponse } from '../components/types';

function isImportDevicesResponse(value: unknown ): value is ImportDevicesResponse {
  return (
    isRecord(value) &&
    typeof value.importedDevices === 'number' &&
    Number.isInteger(value.importedDevices) &&
    value.importedDevices >= 0 &&
    typeof value.fileName === 'string'
  );
}

export async function importDevices( file: File ): Promise<ImportDevicesResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await apiRequest('/import/devices', {
    method: 'POST',
    body: formData,
  });
  return readJsonResponse(
    response,
    isImportDevicesResponse,
    'No se pudo importar el archivo.',
    'La respuesta de importación no tiene el formato esperado.',
  );
}
