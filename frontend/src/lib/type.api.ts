import type {
  DeleteResponse,
  DeviceTypeFieldsResponse,
  DeviceTypeResponse,
  JsonValue,
  CreateTypeInput,
  CreateFieldInput,
  UpdateTypeInput,
  UpdateFieldInput,
  FieldDefinitionResponse,
  TypeResponse
} from '../components/types';
import { apiRequest } from './api';
import { isJsonValue, isRecord, readJsonResponse } from './api-response';

function isTypeResponse( value: unknown ): value is TypeResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    (typeof value.prefix === 'string' || value.prefix === null) &&
    typeof value.separator === 'string' &&
    typeof value.schema_version === 'string' &&
    typeof value.active === 'boolean'
  );
}

function toTypeView( type: TypeResponse ): DeviceTypeResponse {
  return {
    id: type.id,
    name: type.name,
    prefix: type.prefix,
    separator: type.separator,
    schemaVersion: type.schema_version,
    active: type.active,
  };
}

function isFieldDefinitionResponse( value: unknown ): value is FieldDefinitionResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.type_id === 'string' &&
    typeof value.label === 'string' &&
    typeof value.data_type === 'string' &&
    (typeof value.unit === 'string' || value.unit === null) &&
    (value.options === null || isJsonValue(value.options)) &&
    typeof value.uppercase === 'boolean' &&
    typeof value.required === 'boolean' &&
    typeof value.in_description === 'boolean' &&
    typeof value.general_editable === 'boolean' &&
    typeof value.position === 'number' &&
    typeof value.active === 'boolean'
  );
}

function toFieldView( field: FieldDefinitionResponse ): DeviceTypeFieldsResponse {
  const options = Array.isArray(field.options) && field.options.every((option) => typeof option === 'string') ? field.options : null;
  return {
    id: field.id,
    name: field.label,
    dataType: field.data_type,
    unit: field.unit ?? '',
    options,
    sampleValue: '',
    uppercase: field.uppercase,
    required: field.required,
    inDescription: field.in_description,
    generalEditable: field.general_editable,
    position: field.position,
    active: field.active,
  };
}

function toFieldViews( fields: FieldDefinitionResponse[] ): DeviceTypeFieldsResponse[] {
  return fields.map(toFieldView);
}

function isDeleteResponse(value: unknown): value is DeleteResponse {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    value.deleted === true
  );
}

export async function getTypes(): Promise<DeviceTypeResponse[]> {
  const response = await apiRequest('/type');
  const types = await readJsonResponse(
    response,
    (value): value is TypeResponse[] =>
      Array.isArray(value) && value.every(isTypeResponse),
    'No se pudieron cargar los tipos.',
    'La respuesta de tipos no tiene el formato esperado.',
  );
  return types.map(toTypeView);
}

export async function getType(id: string): Promise<DeviceTypeResponse> {
  const response = await apiRequest(`/type/${encodeURIComponent(id)}`);
  const type = await readJsonResponse(
    response,
    isTypeResponse,
    'No se pudo cargar el tipo.',
    'La respuesta del tipo no tiene el formato esperado.',
  );
  return toTypeView(type);
}

export async function createType(data: CreateTypeInput): Promise<DeviceTypeResponse> {
  const response = await apiRequest('/type', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const type = await readJsonResponse(
    response,
    isTypeResponse,
    'No se pudo crear el tipo.',
    'La respuesta del tipo no tiene el formato esperado.',
  );
  return toTypeView(type);
}

export async function updateType(id: string, data: UpdateTypeInput): Promise<DeviceTypeResponse> {
  const response = await apiRequest(`/type/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const type = await readJsonResponse(
    response,
    isTypeResponse,
    'No se pudo actualizar el tipo.',
    'La respuesta del tipo no tiene el formato esperado.',
  );
  return toTypeView(type);
}

export async function deleteType(id: string): Promise<DeleteResponse> {
  const response = await apiRequest(`/type/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return readJsonResponse(
    response,
    isDeleteResponse,
    'No se eliminó el tipo.',
    'La respuesta de eliminación no tiene el formato esperado.',
  );
}

export async function getFields(typeId: string): Promise<DeviceTypeFieldsResponse[]> {
  const response = await apiRequest(
    `/field/type/${encodeURIComponent(typeId)}`,
  );
  const fields = await readJsonResponse(
    response,
    (value): value is FieldDefinitionResponse[] =>
      Array.isArray(value) && value.every(isFieldDefinitionResponse),
    'No se pudieron cargar los campos del tipo.',
    'La respuesta de campos no tiene el formato esperado.',
  );
  return toFieldViews(fields);
}

export async function createField(data: CreateFieldInput ): Promise<DeviceTypeFieldsResponse> {
  const response = await apiRequest('/field', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const field = await readJsonResponse(
    response,
    isFieldDefinitionResponse,
    'No se pudo crear el campo.',
    'La respuesta del campo no tiene el formato esperado.',
  );
  return toFieldView(field);
}

export async function updateField(id: string, data: UpdateFieldInput,): Promise<DeviceTypeFieldsResponse> {
  const response = await apiRequest(`/field/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const field = await readJsonResponse(
    response,
    isFieldDefinitionResponse,
    'No se pudo actualizar el campo.',
    'La respuesta del campo no tiene el formato esperado.',
  );
  return toFieldView(field);
}

export async function deleteField(id: string): Promise<DeleteResponse> {
  const response = await apiRequest(`/field/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return readJsonResponse(
    response,
    isDeleteResponse,
    'No se eliminó el campo.',
    'La respuesta de eliminación no tiene el formato esperado.',
  );
}
