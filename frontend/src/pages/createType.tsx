import { useEffect, useState, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import type { CreateFieldInput, CreateTypeInput, DeviceTypeFieldsResponse, FieldDraft, TypeDraft, UpdateFieldInput, UpdateTypeInput} from '../components/types';
import ClippedDrawer from '../components/drawer';
import { createField, createType, deleteField, getFields, getType, updateField as updateFieldApi,updateType} from '../lib/type.api';
import { formatDescriptionValue, serializeFieldInput, toFieldInput, toFieldDraft, createFieldDraft, createInitialDraft, getTypeIdFromState } from '../components/tools';
import { useLocation } from 'react-router';

export default function CreateType() {
  const location = useLocation();
  const routeTypeId = getTypeIdFromState(location.state);
  const [typeId, setTypeId] = useState(routeTypeId);
  const [draft, setDraft] = useState<TypeDraft>(createInitialDraft);
  const [initialDraft, setInitialDraft] = useState<TypeDraft>(createInitialDraft);
  const [fieldIdMap, setFieldIdMap] = useState<Record<string, string>>({});
  const [initialFieldIdMap, setInitialFieldIdMap] = useState<Record<string, string>>({});
  const [initialFieldInputs, setInitialFieldInputs] = useState<Record<string, string>>({});
  const [deletedFieldIds, setDeletedFieldIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(routeTypeId));
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!routeTypeId) return;

    let isCurrent = true;
    setIsLoading(true);

    async function loadType() {
      try {
        const [type, responseFields] = await Promise.all([
          getType(routeTypeId),
          getFields(routeTypeId),
        ]);
        if (!isCurrent) return;

        const fields = responseFields
          .sort((left, right) => left.position - right.position)
          .map(toFieldDraft);
        const loadedDraft: TypeDraft = {
          name: type.name,
          prefix: type.prefix ?? '',
          separator: type.separator,
          fields,
        };
        const idMap = Object.fromEntries(fields.map((field) => [field.id, field.id]));
        const inputMap = Object.fromEntries(
          fields.map((field, position) => [
            field.id,
            serializeFieldInput(toFieldInput(field, position)),
          ]),
        );

        setTypeId(type.id);
        setDraft(loadedDraft);
        setInitialDraft(loadedDraft);
        setFieldIdMap(idMap);
        setInitialFieldIdMap(idMap);
        setInitialFieldInputs(inputMap);
      } catch (loadError) {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudo cargar el tipo de dispositivo.',
          );
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadType();
    return () => {
      isCurrent = false;
    };
  }, [routeTypeId]);

  const preview = [
    draft.prefix.trim(),
    ...draft.fields
      .filter((field) => field.active && field.inDescription && field.sampleValue.trim())
      .map((field) => formatDescriptionValue(
        field.sampleValue,
        field.unit,
        field.uppercase,
      )),
  ].filter(Boolean).join(draft.separator);

  const updateDraft = <K extends keyof Omit<TypeDraft, 'fields'>>( key: K, value: TypeDraft[K] ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setMessage('');
    setError('');
  };

  const updateField = (id: string, updates: Partial<FieldDraft>) => {
    setDraft((current) => ({
      ...current,
      fields: current.fields.map((field) => (
        field.id === id ? { ...field, ...updates } : field
      )),
    }));
    setMessage('');
    setError('');
  };

  const moveField = (index: number, direction: -1 | 1) => {
    setDraft((current) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.fields.length) return current;

      const fields = [...current.fields];
      [fields[index], fields[targetIndex]] = [fields[targetIndex], fields[index]];
      return { ...current, fields };
    });
    setMessage('');
  };

  const removeField = (fieldId: string) => {
    const persistedId = fieldIdMap[fieldId];
    if (persistedId) {
      setDeletedFieldIds((current) => (
        current.includes(persistedId) ? current : [...current, persistedId]
      ));
    }
    setDraft((current) => ({
      ...current,
      fields: current.fields.filter((field) => field.id !== fieldId),
    }));
    setMessage('');
    setError('');
  };

  const saveType = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (draft.fields.length === 0) {
      setError('Agrega al menos un campo antes de guardar el tipo.');
      return;
    }
    if (draft.fields.some((field) => (
      field.dataType === 'Lista de Opciones'
      && !field.options.split(',').some((option) => option.trim())
    ))) {
      setError('Cada campo de lista de opciones debe incluir al menos una opción.');
      return;
    }

    setIsSaving(true);
    try {
      let savedTypeId = typeId;
      if (savedTypeId) {
        const typeUpdates: UpdateTypeInput = {
          name: draft.name.trim(),
          prefix: draft.prefix.trim() || null,
          separator: draft.separator,
        };
        await updateType(savedTypeId, typeUpdates);
        setInitialDraft((current) => ({ ...draft, fields: current.fields }));
      } else {
        const newType: CreateTypeInput = {
          name: draft.name.trim(),
          prefix: draft.prefix.trim() || null,
          separator: draft.separator,
          schemaVersion: '1',
          active: true,
        };
        const createdType = await createType(newType);
        savedTypeId = createdType.id;
        setTypeId(savedTypeId);
        setInitialDraft({ ...draft, fields: [] });
      }

      let nextFieldIdMap = { ...fieldIdMap };
      let nextFieldInputs = { ...initialFieldInputs };

      for (const [position, field] of draft.fields.entries()) {
        const input = toFieldInput(field, position);
        const serializedInput = serializeFieldInput(input);
        const persistedId = nextFieldIdMap[field.id];

        if (persistedId) {
          if (nextFieldInputs[persistedId] !== serializedInput) {
            const updates: UpdateFieldInput = input;
            await updateFieldApi(persistedId, updates);
          }
          nextFieldInputs[persistedId] = serializedInput;
        } else {
          const createdField = await createField({
            typeId: savedTypeId,
            ...input,
          });
          nextFieldIdMap[field.id] = createdField.id;
          nextFieldInputs[createdField.id] = serializedInput;
        }

        const savedFieldId = nextFieldIdMap[field.id];
        setFieldIdMap({ ...nextFieldIdMap });
        setInitialFieldIdMap({ ...nextFieldIdMap });
        setInitialFieldInputs({ ...nextFieldInputs });
        setInitialDraft((current) => {
          const fields = [...current.fields];
          const existingIndex = fields.findIndex((item) => item.id === field.id);
          if (existingIndex >= 0) fields.splice(existingIndex, 1);
          fields.splice(Math.min(position, fields.length), 0, field);
          return { ...draft, fields };
        });
        if (!savedFieldId) {
          throw new Error(`No se pudo asociar el campo "${field.name}" con su registro.`);
        }
      }

      for (const id of deletedFieldIds) {
        await deleteField(id);
        delete nextFieldInputs[id];
        const deletedClientIds = Object.entries(nextFieldIdMap)
          .filter(([, persistedId]) => persistedId === id)
          .map(([clientId]) => clientId);
        for (const [clientId, persistedId] of Object.entries(nextFieldIdMap)) {
          if (persistedId === id) delete nextFieldIdMap[clientId];
        }
        setFieldIdMap({ ...nextFieldIdMap });
        setInitialFieldIdMap({ ...nextFieldIdMap });
        setInitialFieldInputs({ ...nextFieldInputs });
        setDeletedFieldIds((current) => current.filter((fieldId) => fieldId !== id));
        setInitialDraft((current) => ({
          ...current,
          fields: current.fields.filter((field) => !deletedClientIds.includes(field.id)),
        }));
      }

      setFieldIdMap(nextFieldIdMap);
      setInitialFieldIdMap(nextFieldIdMap);
      setInitialFieldInputs(nextFieldInputs);
      setDeletedFieldIds([]);
      setInitialDraft(draft);
      setMessage(`El tipo "${draft.name.trim()}" se guardó correctamente.`);
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? `No se pudo guardar el tipo: ${saveError.message}`
          : 'No se pudo guardar el tipo.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const discardDraft = () => {
    setDraft(initialDraft);
    setFieldIdMap(initialFieldIdMap);
    setDeletedFieldIds([]);
    setError('');
    setMessage('Se descartaron los cambios sin guardar.');
  };

  return (
    <div className="dashboard" style={styleSheet.dashboard}>
      <div style={styleSheet.layout}>
        <ClippedDrawer />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            p: 3,
          }}
        >
          <Toolbar />
          <h1>{typeId ? 'Editar tipo de dispositivo' : 'Crear tipo de dispositivo'}</h1>
          {isLoading && <p role="status">Cargando tipo y campos...</p>}
          <form onSubmit={saveType}>
            <fieldset disabled={isLoading || isSaving}>
              <legend>Información del tipo</legend>
              <p>
                <label>
                  Nombre del tipo
                  <input
                    required
                    maxLength={1000}
                    value={draft.name}
                    onChange={(event) => updateDraft('name', event.currentTarget.value)}
                  />
                </label>
              </p>
              <p>
                <label>
                  Texto inicial de la descripción
                  <input
                    maxLength={1000}
                    value={draft.prefix}
                    onChange={(event) => updateDraft('prefix', event.currentTarget.value)}
                  />
                </label>
              </p>
              <p>
                <label>
                  Separador
                  <select
                    value={draft.separator}
                    onChange={(event) => updateDraft('separator', event.currentTarget.value)}
                  >
                    <option value=" ">Espacio</option>
                    <option value="-">Guion (-)</option>
                    <option value="_">Guion bajo (_)</option>
                    <option value="/">Diagonal (/)</option>
                    <option value="">Sin separador</option>
                  </select>
                </label>
              </p>
            </fieldset>

            <h2>Campos de la descripción</h2>
            {draft.fields.map((field, index) => (
              <fieldset key={field.id} disabled={isLoading || isSaving}>
                <legend>{field.name || `Campo ${index + 1}`}</legend>
                <button
                  type="button"
                  disabled={index === 0}
                  aria-label={`Mover ${field.name || 'campo'} hacia arriba`}
                  onClick={() => moveField(index, -1)}
                >
                  Subir
                </button>
                {' '}
                <button
                  type="button"
                  disabled={index === draft.fields.length - 1}
                  aria-label={`Mover ${field.name || 'campo'} hacia abajo`}
                  onClick={() => moveField(index, 1)}
                >
                  Bajar
                </button>
                {' '}
                <button
                  type="button"
                  aria-label={`Eliminar ${field.name || 'campo'}`}
                  onClick={() => removeField(field.id)}
                >
                  Eliminar campo
                </button>
                <p>
                  <label>
                    Nombre
                    <input
                      required
                      maxLength={200}
                      value={field.name}
                      onChange={(event) => updateField(field.id, { name: event.currentTarget.value })}
                    />
                  </label>
                  {' '}
                  <span style={styleSheet.fieldTypeRow}>
                    <label>
                      Tipo de dato
                      <select
                        value={field.dataType}
                        onChange={(event) => updateField(field.id, { dataType: event.currentTarget.value })}
                      >
                        <option value="Texto">Texto</option>
                        <option value="Números">Números</option>
                        <option value="Lista de Opciones">Lista de Opciones</option>
                      </select>
                    </label>
                    <label>
                      Unidad
                      <input
                        maxLength={50}
                        value={field.unit}
                        onChange={(event) => updateField(field.id, { unit: event.currentTarget.value })}
                      />
                    </label>
                  </span>
                  {' '}
                  {field.dataType === 'Lista de Opciones' && (
                    <label>
                      Opciones separadas por coma
                      <input
                        required
                        value={field.options}
                        onChange={(event) => updateField(field.id, { options: event.currentTarget.value })}
                      />
                    </label>
                  )}
                </p>
                <p>
                  <label>
                    Valor de ejemplo para la vista previa
                    <input
                      value={field.sampleValue}
                      onChange={(event) => updateField(field.id, { sampleValue: event.currentTarget.value })}
                    />
                  </label>
                </p>
                <p>
                  <label>
                    <input
                      type="checkbox"
                      checked={field.uppercase}
                      onChange={(event) => updateField(field.id, { uppercase: event.currentTarget.checked })}
                    />
                    Mayúsculas
                  </label>
                  {' '}
                  <label>
                    <input
                      type="checkbox"
                      checked={field.required}
                      onChange={(event) => updateField(field.id, { required: event.currentTarget.checked })}
                    />
                    Obligatorio
                  </label>
                  {' '}
                  <label>
                    <input
                      type="checkbox"
                      checked={field.inDescription}
                      onChange={(event) => updateField(field.id, { inDescription: event.currentTarget.checked })}
                    />
                    Parte de la descripción
                  </label>
                  {' '}
                  <label>
                    <input
                      type="checkbox"
                      checked={field.generalEditable}
                      onChange={(event) => updateField(field.id, { generalEditable: event.currentTarget.checked })}
                    />
                    Editable por cualquier usuario
                  </label>
                  {' '}
                  <label>
                    <input
                      type="checkbox"
                      checked={field.active}
                      onChange={(event) => updateField(field.id, { active: event.currentTarget.checked })}
                    />
                    Activo
                  </label>
                </p>
              </fieldset>
            ))}

            <button
              type="button"
              disabled={isLoading || isSaving}
              onClick={() => setDraft((current) => ({
                ...current,
                fields: [...current.fields, createFieldDraft(current.fields.length)],
              }))}
            >
              Agregar campo
            </button>

            <p>
              <strong>Vista previa</strong>
              <br />
              <output aria-live="polite">{preview || 'La descripción aparecerá aquí'}</output>
            </p>

            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            <button type="button" onClick={discardDraft} disabled={isSaving || isLoading}>
              Descartar cambios
            </button>
            {' '}
            <button type="submit" disabled={isSaving || isLoading}>
              {isSaving ? 'Guardando...' : typeId ? 'Guardar cambios' : 'Guardar tipo'}
            </button>
          </form>
        </Box>
      </div>
    </div>
  );
}

const styleSheet: { layout: React.CSSProperties; dashboard: React.CSSProperties; fieldTypeRow: React.CSSProperties;} = {
  layout: {
    width: '100%',
    height: '100%',
    display: 'flex',
    backgroundColor: 'white',
  },
  dashboard: {
    width: '100%',
    height: '100%',
  },
  fieldTypeRow: {
    display: 'inline-flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
  },
};
