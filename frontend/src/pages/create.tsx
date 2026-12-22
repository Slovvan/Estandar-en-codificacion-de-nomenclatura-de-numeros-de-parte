import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import ClippedDrawer from '../components/drawer';
import type {
  CreateDeviceInput,
  DeviceTypeFieldsResponse,
  DeviceTypeResponse,
  DeviceFormValues
} from '../components/types';
import { createDevice } from '../lib/device.api';
import { formatDescriptionValue } from '../components/tools';
import { getFields, getTypes } from '../lib/type.api';
import { useNavigate } from 'react-router';

function getTodayDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${today.getFullYear()}-${month}-${day}`;
}

const emptyDeviceValues: DeviceFormValues = {
  mtl: '',
  partNum: '',
  quantity: '',
  unit: '',
  manufacturer: '',
  vendor: '',
  mxnPerUnit: '',
  usdPerUnit: '',
  totalUsd: '',
  stock: '',
  comments: '',
  releasedDate: getTodayDate(),
};

export default function Create() {
  const [deviceTypes, setDeviceTypes] = useState<DeviceTypeResponse[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState('');
  const [deviceTypeFields, setDeviceTypeFields] = useState<DeviceTypeFieldsResponse[]>([]);
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [deviceValues, setDeviceValues] = useState<DeviceFormValues>(emptyDeviceValues);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [isLoadingFields, setIsLoadingFields] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    let isCurrent = true;

    async function loadTypes() {
      try {
        const types = (await getTypes()).filter((type) => type.active);
        if (!isCurrent) return;

        setDeviceTypes(types);
      } catch (loadError) {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar los tipos de dispositivo.',
          );
        }
      } finally {
        if (isCurrent) setIsLoadingTypes(false);
      }
    }

    void loadTypes();
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedTypeId) {
      setDeviceTypeFields([]);
      setFieldValues({});
      setIsLoadingFields(false);
      return;
    }

    let isCurrent = true;
    setIsLoadingFields(true);

    async function loadFields() {
      try {
        const fields = (await getFields(selectedTypeId)).filter((field) => field.active);
        if (!isCurrent) return;

        setDeviceTypeFields(fields);
        setFieldValues({});
      } catch (loadError) {
        if (isCurrent) {
          setDeviceTypeFields([]);
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar los campos del tipo.',
          );
        }
      } finally {
        if (isCurrent) setIsLoadingFields(false);
      }
    }

    void loadFields();
    return () => {
      isCurrent = false;
    };
  }, [selectedTypeId]);

  const selectedType = deviceTypes.find((type) => type.id === selectedTypeId);
  const descriptionParts = [
    selectedType?.prefix?.trim().toUpperCase() ?? '',
    ...deviceTypeFields
      .filter((field) => field.inDescription)
      .map((field) => formatDescriptionValue(
        fieldValues[field.id] ?? '',
        field.unit,
        field.uppercase,
      )),
  ].filter(Boolean);
  const description = descriptionParts.join(selectedType?.separator ?? ' ');

  const handleDeviceValueChange = (
    field: keyof DeviceFormValues,
    value: string,
  ) => {
    setDeviceValues((current) => ({ ...current, [field]: value }));
  };

  const handleTypeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const typeId = event.currentTarget.value;
    setSelectedTypeId(typeId);
    setDeviceTypeFields([]);
    setFieldValues({});
    setIsLoadingFields(Boolean(typeId));
    setError('');
    setMessage('');
  };

  const handleFieldValueChange = (
    fieldId: string,
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const value = event.currentTarget.value;
    setFieldValues((current) => ({ ...current, [fieldId]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');

    if (!selectedType) {
      setError('Selecciona un tipo de dispositivo.');
      return;
    }
    if (!description.trim()) {
      setError('Completa los campos necesarios para generar la descripción.');
      return;
    }

    const mtl = deviceValues.mtl.trim() ? Number(deviceValues.mtl) : null;
    if (mtl !== null && (!Number.isSafeInteger(mtl) || mtl < 1)) {
      setError('MTL debe ser un número entero positivo.');
      return;
    }

    const payload: CreateDeviceInput = {
      mtl,
      typeId: selectedType.id,
      partNum: deviceValues.partNum.trim() || null,
      fieldValues,
      description,
      originalDescription: description,
      quantity: deviceValues.quantity.trim() || null,
      unit: deviceValues.unit.trim() || null,
      manufacturer: deviceValues.manufacturer.trim() || null,
      vendor: deviceValues.vendor.trim() || null,
      mxnPerUnit: deviceValues.mxnPerUnit.trim() || null,
      usdPerUnit: deviceValues.usdPerUnit.trim() || null,
      totalUsd: deviceValues.totalUsd.trim() || null,
      stock: deviceValues.stock.trim() || null,
      comments: deviceValues.comments.trim() || null,
      releasedDate: deviceValues.releasedDate || null,
    };

    setIsSaving(true);
    try {
      const createdDevice = await createDevice(payload);
      setMessage(
        `Dispositivo ${createdDevice.part_num ?? createdDevice.id} creado correctamente.`,
      );
      setDeviceValues({ ...emptyDeviceValues, releasedDate: getTodayDate() });
      setFieldValues({});
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : 'No se pudo guardar el dispositivo.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  const discardDevice = () => {
    setDeviceValues({ ...emptyDeviceValues, releasedDate: getTodayDate() });
    setFieldValues({});
    setError('');
    setMessage('');
  };

  const handleCopyDescription = async () => {
    try {
      await navigator.clipboard.writeText(description);
      setError('');
      setMessage('Descripción copiada.');
    } catch {
      setError('No se pudo copiar. Revisa los permisos del navegador.');
      setMessage('');
    }
  };

  const handletypeFieldCreate = () => {
    selectedTypeId ? navigate('/create-Type', {state:selectedTypeId}) : navigate('/create-Type')
  }

  const renderTextField = (
    label: string,
    field: keyof DeviceFormValues,
    type = 'text',
    step?: string,
  ) => (
    <p key={field}>
      <label>
        {label}
        <input
          name={field}
          type={type}
          step={step}
          min={field === 'mtl' ? '1' : type === 'number' ? '0' : undefined}
          value={deviceValues[field]}
          onChange={(event) => handleDeviceValueChange(field, event.currentTarget.value)}
        />
      </label>
    </p>
  );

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
          {isLoadingTypes && <p role="status">Cargando tipos...</p>}
          {!isLoadingTypes && deviceTypes.length === 0 && (
            <p>No hay tipos activos. Crea un tipo antes de registrar dispositivos.</p>
          )}
          <form onSubmit={handleSubmit}>
            <fieldset disabled={isLoadingTypes || isSaving}>
              <legend>Características para la descripción</legend>
              <p>
                <label>
                  Tipo de dispositivo
                  <select value={selectedTypeId} onChange={handleTypeChange}>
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
                        onChange={(event) => handleFieldValueChange(field.id, event)}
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
                        onChange={(event) => handleFieldValueChange(field.id, event)}
                      />
                    )}
                  </label>
                </p>
              ))}
            <p>
              <button type="button" onClick={handletypeFieldCreate}>
                {selectedTypeId ? "Añadir Nuevo Campos": "Crear tipo de dispositivo"}
              </button>
            </p>
            </fieldset>

            <fieldset disabled={isLoadingTypes || isSaving}>
              <legend>Información del dispositivo</legend>
              {renderTextField('MTL', 'mtl', 'number', '1')}
              {renderTextField('Número de parte', 'partNum')}
              {renderTextField('Cantidad', 'quantity', 'number', '0.001')}
              {renderTextField('Unidad', 'unit')}
              {renderTextField('Fabricante', 'manufacturer')}
              {renderTextField('Proveedor', 'vendor')}
              {renderTextField('MXN por unidad', 'mxnPerUnit', 'number', '0.0001')}
              {renderTextField('USD por unidad', 'usdPerUnit', 'number', '0.0001')}
              {renderTextField('Total USD', 'totalUsd', 'number', '0.01')}
              {renderTextField('Existencia', 'stock', 'number', '0.001')}
              <p>
                <label>
                  Comentarios
                  <textarea
                    value={deviceValues.comments}
                    onChange={(event) => handleDeviceValueChange('comments', event.currentTarget.value)}
                  />
                </label>
              </p>
              <p>
                <label>
                  Fecha de liberación
                  <input
                    type="date"
                    value={deviceValues.releasedDate}
                    onChange={(event) => handleDeviceValueChange('releasedDate', event.currentTarget.value)}
                  />
                </label>
              </p>
            </fieldset>

            <p>
              <label>
                Descripción concatenada
                <textarea readOnly rows={3} value={description} />
              </label>
            </p>
            {error && <p role="alert">{error}</p>}
            {message && <p role="status">{message}</p>}
            <button type="button" onClick={discardDevice} disabled={isSaving}>
              Descartar
            </button>
            {' '}
            <button type="button" onClick={handleCopyDescription} disabled={!description}>
              Copiar descripción
            </button>
            {' '}
            <button type="submit" disabled={isLoadingTypes || isLoadingFields || isSaving || !selectedTypeId}>
              {isSaving ? 'Guardando...' : 'Guardar'}
            </button>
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
