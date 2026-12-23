
import type { EditingDescriptionProps } from './types';

export default function EditingDescription({
  deviceTypes,
  selectedTypeId,
  deviceTypeFields,
  fieldValues,
  isLoadingTypes,
  isLoadingFields,
  isSaving,
  onTypeChange,
  onFieldValueChange,
  onCreateType }: EditingDescriptionProps) {
  return (
    <fieldset disabled={isLoadingTypes || isSaving}>
      <legend>Características para la descripción</legend>
      <p>
        <label>
          Tipo de dispositivo
          <select value={selectedTypeId} onChange={onTypeChange}>
            <option value="">Selecciona un tipo</option>
            {deviceTypes.map((type) => (
              <option key={type.id} value={type.id}>{type.name}</option>
            ))}
          </select>
        </label>
      </p>
      {isLoadingFields && <p role="status">Cargando campos...</p>}
      {!isLoadingFields && deviceTypeFields.map((field) => (
        <p key={field.id}>
          <label>
            {field.name}{field.unit ? ` (${field.unit})` : ''}
            {field.dataType === 'Lista de Opciones' && field.options?.length ? (
              <select
                disabled={isLoadingFields}
                required={field.required}
                value={fieldValues[field.id] ?? ''}
                onChange={(event) => onFieldValueChange(field.id, event)}
              >
                <option value="">Selecciona una opción</option>
                {field.options.map((option) => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            ) : (
              <input
                disabled={isLoadingFields}
                required={field.required}
                type={field.dataType === 'Números' ? 'number' : 'text'}
                value={fieldValues[field.id] ?? ''}
                onChange={(event) => onFieldValueChange(field.id, event)}
              />
            )}
          </label>
        </p>
      ))}
      <p>
        <button type="button" onClick={onCreateType}>
          {selectedTypeId ? 'Añadir Nuevo Campos' : 'Crear tipo de dispositivo'}
        </button>
      </p>
    </fieldset>
  );
}
