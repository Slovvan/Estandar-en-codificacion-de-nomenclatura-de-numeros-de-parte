import { TypeDraft, FieldDraft, CreateFieldInput, DeviceTypeFieldsResponse } from "../components/types";

function formatDescriptionValue(
  value: string,
  unit: string | null | undefined,
  uppercase: boolean,
): string {
  const trimmedValue = value.trim();
  const trimmedUnit = unit?.trim() ?? '';
  const isMissingUnit = !trimmedUnit || /^n\/a$/i.test(trimmedUnit);

  if (!trimmedValue) return '';

  const alreadyHasUnit = !isMissingUnit
    && trimmedValue.toUpperCase().endsWith(trimmedUnit.toUpperCase());
  const formattedValue = isMissingUnit || alreadyHasUnit
    ? trimmedValue
    : `${trimmedValue}${trimmedUnit}`;

  return uppercase ? formattedValue.toUpperCase() : formattedValue;
}

function getTypeIdFromState(state: unknown): string {
  if (typeof state === 'string') return state;
  if (typeof state === 'object' && state !== null && 'typeId' in state) {
    const typeId = state.typeId;
    return typeof typeId === 'string' ? typeId : '';
  }
  return '';
}

function createInitialDraft(): TypeDraft {
  return {
    name: '',
    prefix: '',
    separator: ' ',
    fields: [],
  };
}

function createFieldDraft(position: number): FieldDraft {
  return {
    id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: '',
    dataType: 'Texto',
    unit: '',
    options: '',
    sampleValue: '',
    uppercase: false,
    required: false,
    inDescription: true,
    generalEditable: true,
    active: true,
    position,
  };
}

function toFieldDraft(field: DeviceTypeFieldsResponse): FieldDraft {
  return {
    id: field.id,
    name: field.name,
    dataType: field.dataType,
    unit: field.unit,
    options: field.options?.join(', ') ?? '',
    sampleValue: field.sampleValue,
    uppercase: field.uppercase,
    required: field.required,
    inDescription: field.inDescription,
    generalEditable: field.generalEditable,
    active: field.active,
    position: field.position,
  };
}

function toFieldInput(field: FieldDraft, position: number): Omit<CreateFieldInput, 'typeId'> {
  const options = field.dataType === 'Lista de Opciones'
    ? field.options.split(',').map((option) => option.trim()).filter(Boolean)
    : null;

  return {
    label: field.name.trim(),
    dataType: field.dataType,
    unit: field.unit.trim() || null,
    options,
    uppercase: field.uppercase,
    required: field.required,
    inDescription: field.inDescription,
    generalEditable: field.generalEditable,
    position,
    active: field.active,
  };
}

function serializeFieldInput(input: Omit<CreateFieldInput, 'typeId'>): string {
  return JSON.stringify(input);
}

export {formatDescriptionValue, getTypeIdFromState, createInitialDraft, createFieldDraft, toFieldDraft, toFieldInput, serializeFieldInput }