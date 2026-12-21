import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import ClippedDrawer from '../components/drawer.tsx';
import { DeviceField, DeviceType, ExtraField, ReleasedDate} from '../components/types.tsx'

const sensorType: DeviceType = {
    id: 'sensor-template',
    name: 'Sensor',
    prefix: 'Sensor',
    separator: ' ',
    fields: [
        {
            id: 'technology',
            name: 'Tecnología',
            dataType: 'Lista de Opciones',
            unit: '',
            options: ['Inductivo', 'Capacitivo'],
            sampleValue: 'Inductivo',
            uppercase: true,
            required: true,
            inDescription: true,
        },
        {
            id: 'output',
            name: 'Salida',
            dataType: 'Texto',
            unit: '',
            options: null,
            sampleValue: 'PNP',
            uppercase: true,
            required: true,
            inDescription: true,
        },
        {
            id: 'voltage',
            name: 'Voltaje',
            dataType: 'Texto',
            unit: 'V',
            options: null,
            sampleValue: '24V',
            uppercase: true,
            required: true,
            inDescription: true,
        },
        {
            id: 'distance',
            name: 'Distancia',
            dataType: 'Texto',
            unit: 'MM',
            options: null,
            sampleValue: '8MM',
            uppercase: true,
            required: true,
            inDescription: true,
        },
        {
            id: 'connection',
            name: 'Conexión',
            dataType: 'Texto',
            unit: '',
            options: null,
            sampleValue: 'M12',
            uppercase: true,
            required: true,
            inDescription: true,
        },
        {
            id: 'field-8',
            name: 'Field 8',
            dataType: 'Texto',
            unit: '',
            options: null,
            sampleValue: '',
            uppercase: true,
            required: false,
            inDescription: true,
        },
        {
            id: 'field-9',
            name: 'Field 9',
            dataType: 'Texto',
            unit: '',
            options: null,
            sampleValue: '',
            uppercase: true,
            required: false,
            inDescription: true,
        },
    ],
};

function isDeviceType(value: unknown): value is DeviceType {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const type = value as Record<string, unknown>;
    return typeof type.id === 'string'
        && typeof type.name === 'string'
        && typeof type.prefix === 'string'
        && typeof type.separator === 'string'
        && Array.isArray(type.fields)
        && type.fields.every((field: unknown) => {
            if (typeof field !== 'object' || field === null) {
                return false;
            }

            const candidate = field as Record<string, unknown>;
            return typeof candidate.id === 'string'
                && typeof candidate.name === 'string'
                && ['Texto', 'Números', 'Lista de Opciones'].includes(String(candidate.dataType))
                && typeof candidate.sampleValue === 'string'
                && typeof candidate.uppercase === 'boolean'
                && typeof candidate.required === 'boolean'
                && typeof candidate.inDescription === 'boolean'
                && typeof candidate.unit === 'string'
                && (candidate.options === null
                    || (Array.isArray(candidate.options)
                        && candidate.options.every((option) => typeof option === 'string')));
        });
}

function getSampleValues(type: DeviceType): Record<string, string> {
    return Object.fromEntries(type.fields.map((field) => [field.id, field.sampleValue]));
}

function getInitialDate(): ReleasedDate {
    const now = new Date();
    return {
        day: now.getDate(),
        month: now.getMonth() + 1,
        year: now.getFullYear(),
    };
}

export default function Create() {
    const [deviceTypes, setDeviceTypes] = useState<DeviceType[]>([sensorType]);
    const [selectedTypeId, setSelectedTypeId] = useState(sensorType.id);
    const [partNumber, setPartNumber] = useState('NP-00001');
    const [fieldValues, setFieldValues] = useState<Record<string, string>>(
        getSampleValues(sensorType),
    );
    const [extraFields, setExtraFields] = useState<ExtraField[]>([]);
    const [releasedDate, setReleasedDate] = useState<ReleasedDate>(getInitialDate);
    const [imageData, setImageData] = useState<string | null>(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const selectedType = deviceTypes.find((type) => type.id === selectedTypeId) ?? sensorType;

    useEffect(() => {
        try {
            const storedTypes = localStorage.getItem('deviceTypes');
            if (!storedTypes) {
                return;
            }

            const parsedTypes: unknown = JSON.parse(storedTypes);
            if (!Array.isArray(parsedTypes) || !parsedTypes.every(isDeviceType)) {
                throw new Error('La lista de tipos guardada tiene un formato no válido.');
            }

            if (parsedTypes.length > 0) {
                setDeviceTypes(parsedTypes);
                setSelectedTypeId(parsedTypes[0].id);
                setFieldValues(getSampleValues(parsedTypes[0]));
            }
        } catch (loadError) {
            setError(loadError instanceof Error
                ? `No se pudieron cargar los tipos guardados: ${loadError.message}`
                : 'No se pudieron cargar los tipos guardados.');
        }
    }, []);

    const description = [
        selectedType.prefix.trim().toUpperCase(),
        ...selectedType.fields
            .filter((field) => field.inDescription && fieldValues[field.id]?.trim())
            .map((field) => {
                const value = fieldValues[field.id].trim();
                return field.uppercase ? value.toUpperCase() : value;
            }),
        ...extraFields
            .filter((field) => field.value.trim())
            .map((field) => field.value.trim().toUpperCase()),
    ].filter(Boolean).join(selectedType.separator);

    const updateReleasedDate = (updates: Partial<ReleasedDate>) => {
        setReleasedDate((current) => {
            const nextDate = { ...current, ...updates };
            const lastDay = new Date(nextDate.year, nextDate.month, 0).getDate();
            return { ...nextDate, day: Math.min(nextDate.day, lastDay) };
        });
    };

    const handleTypeChange = (typeId: string) => {
        const type = deviceTypes.find((item) => item.id === typeId);
        if (!type) {
            setError('No se encontró el tipo de dispositivo seleccionado.');
            return;
        }

        setSelectedTypeId(type.id);
        setFieldValues(getSampleValues(type));
        setError('');
        setMessage('');
    };

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0];
        setImageData(null);
        setError('');
        setMessage('');

        if (!file) {
            return;
        }
        if (!file.type.startsWith('image/')) {
            setError('Selecciona un archivo de imagen válido.');
            event.currentTarget.value = '';
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === 'string') {
                setImageData(reader.result);
            } else {
                setError('No se pudo leer la imagen seleccionada.');
            }
        };
        reader.onerror = () => setError('No se pudo leer la imagen seleccionada.');
        reader.readAsDataURL(file);
    };

    const copyDescription = async () => {
        try {
            await navigator.clipboard.writeText(description);
            setMessage('Descripción copiada.');
            setError('');
        } catch {
            setError('No se pudo copiar. Revisa los permisos del navegador.');
            setMessage('');
        }
    };

    const saveDevice = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        setMessage('');

        try {
            const storedDevices = JSON.parse(localStorage.getItem('devices') ?? '[]');
            if (!Array.isArray(storedDevices)) {
                throw new Error('La lista de dispositivos guardada tiene un formato no válido.');
            }

            const fieldValuesWithExtras = {
                ...fieldValues,
                ...Object.fromEntries(extraFields.map((field) => [field.name, field.value])),
            };
            const device = {
                id: `${Date.now()}`,
                partNumber: partNumber.trim(),
                typeId: selectedType.id,
                typeName: selectedType.name,
                fieldValues: fieldValuesWithExtras,
                description,
                originalDescription: description,
                releasedDate: `${releasedDate.year}-${String(releasedDate.month).padStart(2, '0')}-${String(releasedDate.day).padStart(2, '0')}`,
                image: imageData,
            };

            localStorage.setItem('devices', JSON.stringify([...storedDevices, device]));
            setMessage(`El dispositivo ${device.partNumber} se guardó en este navegador.`);
        } catch (saveError) {
            setError(saveError instanceof Error
                ? `No se pudo guardar el dispositivo: ${saveError.message}`
                : 'No se pudo guardar el dispositivo en este navegador.');
        }
    };

    const discardDevice = () => {
        setPartNumber('');
        setFieldValues(Object.fromEntries(selectedType.fields.map((field) => [field.id, ''])));
        setExtraFields([]);
        setReleasedDate(getInitialDate());
        setImageData(null);
        setError('');
        setMessage('Se descartaron los datos del dispositivo.');
    };

    const todayYear = new Date().getFullYear();
    const daysInMonth = new Date(releasedDate.year, releasedDate.month, 0).getDate();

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
                    <h1>Crear dispositivo</h1>
                    <form onSubmit={saveDevice}>
                        <fieldset>
                            <legend>Información del dispositivo</legend>
                            <p>
                                <label>
                                    No. de Parte
                                    <input
                                        required
                                        maxLength={100}
                                        value={partNumber}
                                        onChange={(event) => {
                                            setPartNumber(event.target.value);
                                            setError('');
                                            setMessage('');
                                        }}
                                    />
                                </label>
                            </p>
                            <p>
                                <label>
                                    Dispositivo
                                    <select
                                        value={selectedType.id}
                                        onChange={(event) => handleTypeChange(event.target.value)}
                                    >
                                        {deviceTypes.map((type) => (
                                            <option key={type.id} value={type.id}>{type.name}</option>
                                        ))}
                                    </select>
                                </label>
                            </p>
                        </fieldset>

                        <fieldset>
                            <legend>Características</legend>
                            {selectedType.fields.map((field) => (
                                <p key={field.id}>
                                    <label>
                                        {field.name}{field.unit ? ` (${field.unit})` : ''}
                                        {field.dataType === 'Lista de Opciones' && field.options?.length ? (
                                            <select
                                                required={field.required}
                                                value={fieldValues[field.id] ?? ''}
                                                onChange={(event) => setFieldValues((current) => ({
                                                    ...current,
                                                    [field.id]: event.target.value,
                                                }))}
                                            >
                                                <option value="">Selecciona una opción</option>
                                                {field.options.map((option) => (
                                                    <option key={option} value={option}>{option}</option>
                                                ))}
                                            </select>
                                        ) : (
                                            <input
                                                required={field.required}
                                                type={field.dataType === 'Números' ? 'number' : 'text'}
                                                value={fieldValues[field.id] ?? ''}
                                                onChange={(event) => setFieldValues((current) => ({
                                                    ...current,
                                                    [field.id]: event.target.value,
                                                }))}
                                            />
                                        )}
                                    </label>
                                </p>
                            ))}

                            {extraFields.map((field) => (
                                <p key={field.id}>
                                    <label>
                                        Campo adicional
                                        <input
                                            value={field.name}
                                            placeholder="Nombre del campo"
                                            onChange={(event) => setExtraFields((current) => current.map((item) =>
                                                item.id === field.id ? { ...item, name: event.target.value } : item,
                                            ))}
                                        />
                                        <input
                                            aria-label={`Valor de ${field.name || 'campo adicional'}`}
                                            value={field.value}
                                            onChange={(event) => setExtraFields((current) => current.map((item) =>
                                                item.id === field.id ? { ...item, value: event.target.value } : item,
                                            ))}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setExtraFields((current) =>
                                                current.filter((item) => item.id !== field.id),
                                            )}
                                        >
                                            Quitar campo
                                        </button>
                                    </label>
                                </p>
                            ))}
                            <button
                                type="button"
                                onClick={() => setExtraFields((current) => [
                                    ...current,
                                    { id: `${Date.now()}-${Math.random()}`, name: '', value: '' },
                                ])}
                            >
                                Agregar campo
                            </button>
                        </fieldset>

                        <fieldset>
                            <legend>Fecha de liberación e imagen</legend>
                            <label>
                                Día
                                <select
                                    value={releasedDate.day}
                                    onChange={(event) => updateReleasedDate({ day: Number(event.target.value) })}
                                >
                                    {Array.from({ length: daysInMonth }, (_, index) => index + 1).map((day) => (
                                        <option key={day} value={day}>{day}</option>
                                    ))}
                                </select>
                            </label>
                            {' '}
                            <label>
                                Mes
                                <select
                                    value={releasedDate.month}
                                    onChange={(event) => updateReleasedDate({ month: Number(event.target.value) })}
                                >
                                    {Array.from({ length: 12 }, (_, index) => index + 1).map((month) => (
                                        <option key={month} value={month}>{month}</option>
                                    ))}
                                </select>
                            </label>
                            {' '}
                            <label>
                                Año
                                <select
                                    value={releasedDate.year}
                                    onChange={(event) => updateReleasedDate({ year: Number(event.target.value) })}
                                >
                                    {Array.from({ length: 21 }, (_, index) => todayYear - 10 + index).map((year) => (
                                        <option key={year} value={year}>{year}</option>
                                    ))}
                                </select>
                            </label>
                            <p>
                                <label>
                                    Imagen
                                    <input type="file" accept="image/*" onChange={handleImageChange} />
                                </label>
                            </p>
                            {imageData && <img src={imageData} alt="Vista previa del dispositivo" />}
                        </fieldset>

                        <p>
                            <label>
                                Descripción concatenada
                                <textarea readOnly rows={4} value={description} />
                            </label>
                        </p>

                        {error && <p role="alert">{error}</p>}
                        {message && <p role="status">{message}</p>}
                        <button type="button" onClick={discardDevice}>Descartar</button>
                        {' '}
                        <button type="button" onClick={copyDescription}>Copiar</button>
                        {' '}
                        <button type="submit">Guardar</button>
                    </form>
                </Box>
            </div>
        </div>
    );
}

const styleSheet: { layout: React.CSSProperties; dashboard: React.CSSProperties } = {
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
};
