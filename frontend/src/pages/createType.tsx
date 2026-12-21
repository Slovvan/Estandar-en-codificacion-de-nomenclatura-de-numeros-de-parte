import { useState, type FormEvent } from 'react';
import ClippedDrawer from '../components/drawer.tsx';
import Toolbar from '@mui/material/Toolbar';
import Box from "@mui/material/Box";
import {FieldDataType, TypeField, TypeDraft} from '../components/types.tsx'

const createInitialDraft = (): TypeDraft => ({
    name: 'Sensor',
    prefix: 'Sensor',
    separator: ' ',
    fields: [
        {
            id: 'field-type',
            name: 'Tipo',
            dataType: 'Lista de Opciones',
            unit: '',
            options: 'INDUCTIVO PNP, CAPACITIVO NPN',
            sampleValue: 'INDUCTIVO PNP',
            uppercase: true,
            required: true,
            inDescription: true,
            generalEditable: true,
        },
        {
            id: 'field-pins',
            name: 'Pines',
            dataType: 'Números',
            unit: 'N/A',
            options: '',
            sampleValue: '8MM M12',
            uppercase: true,
            required: true,
            inDescription: true,
            generalEditable: true,
        },
        {
            id: 'field-voltage',
            name: 'Voltaje',
            dataType: 'Texto',
            unit: 'V',
            options: '',
            sampleValue: '24V',
            uppercase: true,
            required: true,
            inDescription: true,
            generalEditable: true,
        },
    ],
});

function createField(): TypeField {
    return {
        id: `${Date.now()}-${Math.random()}`,
        name: '',
        dataType: 'Texto',
        unit: '',
        options: '',
        sampleValue: '',
        uppercase: false,
        required: false,
        inDescription: true,
        generalEditable: true,
    };
}

export default function CreateType() {
    const [draft, setDraft] = useState<TypeDraft>(createInitialDraft);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const preview = [
        draft.prefix,
        ...draft.fields
            .filter((field) => field.inDescription && field.sampleValue.trim())
            .map((field) => field.uppercase ? field.sampleValue.trim().toUpperCase() : field.sampleValue.trim()),
    ].filter(Boolean).join(draft.separator);

    const updateDraft = <K extends keyof TypeDraft>(key: K, value: TypeDraft[K]) => {
        setDraft((current) => ({ ...current, [key]: value }));
        setMessage('');
        setError('');
    };

    const updateField = (id: string, updates: Partial<TypeField>) => {
        setDraft((current) => ({
            ...current,
            fields: current.fields.map((field) =>
                field.id === id ? { ...field, ...updates } : field,
            ),
        }));
        setMessage('');
        setError('');
    };

    const moveField = (index: number, direction: -1 | 1) => {
        setDraft((current) => {
            const targetIndex = index + direction;
            if (targetIndex < 0 || targetIndex >= current.fields.length) {
                return current;
            }

            const fields = [...current.fields];
            [fields[index], fields[targetIndex]] = [fields[targetIndex], fields[index]];
            return { ...current, fields };
        });
        setMessage('');
    };

    const saveType = (event: FormEvent<HTMLFormElement>) => {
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

        try {
            const savedTypes = JSON.parse(localStorage.getItem('deviceTypes') ?? '[]');
            if (!Array.isArray(savedTypes)) {
                throw new Error('El formato guardado no es válido.');
            }

            const savedType = {
                ...draft,
                id: `${Date.now()}`,
                fields: draft.fields.map(({ options, ...field }, position) => ({
                    ...field,
                    position,
                    options: field.dataType === 'Lista de Opciones'
                        ? options.split(',').map((option) => option.trim()).filter(Boolean)
                        : null,
                    active: true,
                })),
                schemaVersion: '1',
                active: false,
            };
            localStorage.setItem('deviceTypes', JSON.stringify([...savedTypes, savedType]));
            setMessage(`El tipo "${draft.name}" se guardó en este navegador.`);
        } catch (saveError) {
            setError(saveError instanceof Error
                ? `No se pudo guardar el tipo: ${saveError.message}`
                : 'No se pudo guardar el tipo en este navegador.');
        }
    };

    const discardDraft = () => {
        setDraft(createInitialDraft());
        setError('');
        setMessage('Se descartaron los cambios y se restauró el ejemplo.');
    };

    return (
        <div className="dashboard" style={styleSheet.dashboard}>
            <div style={styleSheet.layout}>
                <ClippedDrawer />
                <Box component="main"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        p: 3,
                    }}>
                    <Toolbar />
                <h1>Crear tipo de dispositivo</h1>
                <form onSubmit={saveType}>
                    <fieldset>
                        <legend>Información del tipo</legend>
                        <label>
                            Nombre del tipo
                            <input
                                required
                                maxLength={1000}
                                value={draft.name}
                                onChange={(event) => updateDraft('name', event.target.value)}
                            />
                        </label>
                        {' '}
                        <label>
                            Texto inicial de la descripción
                            <input
                                maxLength={1000}
                                value={draft.prefix}
                                onChange={(event) => updateDraft('prefix', event.target.value)}
                            />
                        </label>
                        {' '}
                        <label>
                            Separador
                            <select
                                value={draft.separator}
                                onChange={(event) => updateDraft('separator', event.target.value)}
                            >
                                <option value=" ">Espacio</option>
                                <option value="-">Guion (-)</option>
                                <option value="_">Guion bajo (_)</option>
                                <option value="/">Diagonal (/)</option>
                            </select>
                        </label>
                    </fieldset>

                    <h2>Campos de la descripción</h2>
                    {draft.fields.map((field, index) => (
                        <fieldset key={field.id}>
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
                                onClick={() => updateDraft(
                                    'fields',
                                    draft.fields.filter((item) => item.id !== field.id),
                                )}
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
                                        onChange={(event) => updateField(field.id, { name: event.target.value })}
                                    />
                                </label>
                                {' '}
                                <label>
                                    Tipo de dato
                                    <select
                                        value={field.dataType}
                                        onChange={(event) => updateField(field.id, {
                                            dataType: event.target.value as FieldDataType,
                                        })}
                                    >
                                        <option>Texto</option>
                                        <option>Números</option>
                                        <option>Lista de Opciones</option>
                                    </select>
                                </label>
                                {' '}
                                <label>
                                    Unidad
                                    <input
                                        maxLength={50}
                                        value={field.unit}
                                        onChange={(event) => updateField(field.id, { unit: event.target.value })}
                                    />
                                </label>
                                {' '}
                                {field.dataType === 'Lista de Opciones' && (
                                    <label>
                                        Opciones separadas por coma
                                        <input
                                            required
                                            value={field.options}
                                            onChange={(event) => updateField(field.id, { options: event.target.value })}
                                        />
                                    </label>
                                )}
                            </p>
                            <p>
                                <label>
                                    Valor de ejemplo para la vista previa
                                    <input
                                        value={field.sampleValue}
                                        onChange={(event) => updateField(field.id, { sampleValue: event.target.value })}
                                    />
                                </label>
                            </p>
                            <p>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={field.uppercase}
                                        onChange={(event) => updateField(field.id, { uppercase: event.target.checked })}
                                    />
                                    Mayúsculas
                                </label>
                                {' '}
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={field.required}
                                        onChange={(event) => updateField(field.id, { required: event.target.checked })}
                                    />
                                    Obligatorio
                                </label>
                                {' '}
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={field.inDescription}
                                        onChange={(event) => updateField(field.id, { inDescription: event.target.checked })}
                                    />
                                    Parte de la descripción
                                </label>
                                {' '}
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={field.generalEditable}
                                        onChange={(event) => updateField(field.id, { generalEditable: event.target.checked })}
                                    />
                                    Editable por cualquier usuario
                                </label>
                            </p>
                        </fieldset>
                    ))}

                    <button type="button" onClick={() => updateDraft('fields', [...draft.fields, createField()])}>
                        Agregar campo
                    </button>

                    <p>
                        <strong>Vista previa</strong>
                        <br />
                        <output aria-live="polite">{preview || 'La descripción aparecerá aquí'}</output>
                    </p>

                    {error && <p role="alert">{error}</p>}
                    {message && <p role="status">{message}</p>}
                    <button type="button" onClick={discardDraft}>Descartar cambios</button>
                    {' '}
                    <button type="submit">Guardar tipo</button>
                </form>
                </Box>
            </div>
        </div>
    );
}

const styleSheet: { layout: React.CSSProperties; dashboard: React.CSSProperties } = {
    layout: {
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: "white",
    },
    dashboard: {
        width: "100%",
        height: "100%",
    },
};
