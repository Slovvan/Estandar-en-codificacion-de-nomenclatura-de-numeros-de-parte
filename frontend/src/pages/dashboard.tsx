import type { GridColDef, GridRowModel } from '@mui/x-data-grid';
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Metrics from '../components/metrics';
import EditingTable from '../components/editingTable';
import ClippedDrawer from '../components/drawer';
import { deleteDevice, getDevices } from '../lib/device.api';
import { toDeviceGridRow, updateDeviceGridRow } from '../lib/device-grid';

const columns: GridColDef[] = [
  { field: 'mtl', headerName: 'MTL', width: 80, editable: true },
  { field: 'partNumber', headerName: 'PART NUMBER', width: 150, editable: true },
  { field: 'description', headerName: 'DESCRIPTION', width: 500, editable: true },
  { field: 'quantity', headerName: 'CTD', width: 80, editable: true },
  { field: 'unit', headerName: 'UNIT', width: 80, editable: true },
  { field: 'manufacturer', headerName: 'MANUFACTURER', width: 160, editable: true },
  { field: 'vendor', headerName: 'VENDOR', width: 200, editable: true },
  { field: 'mxn', headerName: 'MXN / UNIT', width: 120, editable: true },
  { field: 'dollar', headerName: 'DOLLAR / UNIT', width: 130, editable: true },
  { field: 'total', headerName: 'TOTAL USD', width: 120, editable: true },
  { field: 'stock', headerName: 'STOCK', width: 100, editable: true },
  { field: 'comments', headerName: 'COMMENTS', width: 250, editable: true },
  { field: 'released', headerName: 'RELEASED DATE', width: 140, editable: true },
];

export default function Dashboard() {
  const [rows, setRows] = useState<GridRowModel[]>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;

    async function loadDevices() {
      try {
        const devices = await getDevices();
        if (isCurrent) setRows(devices.map(toDeviceGridRow));
      } catch (loadError) {
        if (isCurrent) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'No se pudieron cargar los dispositivos.',
          );
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    void loadDevices();
    return () => {
      isCurrent = false;
    };
  }, []);

  const handleUpdate = async (row: GridRowModel, oldRow: GridRowModel) => {
    const updatedRow = await updateDeviceGridRow(row, oldRow);
    setRows((current) => current.map((item) => item.id === updatedRow.id ? updatedRow : item));
    setError('');
    return updatedRow;
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('¿Eliminar este dispositivo?')) return;

    setError('');
    try {
      await deleteDevice(id);
      setRows((current) => current.filter((row) => String(row.id) !== id));
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'No se pudo eliminar el dispositivo.',
      );
    }
  };

  const handleGridError = (gridError: unknown) => {
    setError(
      gridError instanceof Error
        ? gridError.message
        : 'No se pudieron guardar los cambios del dispositivo.',
    );
  };

  return (
    <div className="dashboard" style={styleSheet.dashboard}>
      <div style={styleSheet.layout}>
        <ClippedDrawer />
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: 3 }}>
          <Toolbar />
          <div style={styleSheet.main}>
            {isLoading && <p role="status">Cargando dispositivos…</p>}
            {error && <p role="alert">{error}</p>}
            {!isLoading && !error && rows.length === 0 && (
              <p>No hay dispositivos registrados.</p>
            )}
            <div className="tables" style={styleSheet.tables}>
              <EditingTable
                rows={rows}
                columns={columns}
                onUpdateRow={handleUpdate}
                onDeleteRow={handleDelete}
                onError={handleGridError}
              />
            </div>
            <Metrics n={1} />
          </div>
        </Box>
      </div>
    </div>
  );
}

const styleSheet: { layout: React.CSSProperties; main: React.CSSProperties; tables: React.CSSProperties; dashboard: React.CSSProperties;} = {
  layout: {
    width: '100%',
    height: '100%',
    display: 'flex',
    backgroundColor: 'white',
  },
  main: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minWidth: 0,
  },
  tables: {
    width: '100%',
    height: '100%',
    minWidth: 0,
  },
  dashboard: {
    width: '100%',
    height: '100%',
  },
};
