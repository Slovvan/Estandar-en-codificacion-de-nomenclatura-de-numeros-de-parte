import type { GridColDef, GridRowsProp } from '@mui/x-data-grid';
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import ClippedDrawer from '../components/drawer.tsx';
import Table from '../components/table.tsx';
import { getDevices } from '../lib/device.api.ts';

const columns: GridColDef[] = [
  { field: 'mtl', headerName: 'MTL', width: 80 },
  { field: 'partNumber', headerName: 'PART NUMBER', width: 150 },
  { field: 'description', headerName: 'DESCRIPTION', width: 500 },
  { field: 'quantity', headerName: 'CTD', width: 80 },
  { field: 'unit', headerName: 'UNIT', width: 80 },
  { field: 'manufacturer', headerName: 'MANUFACTURER', width: 160 },
  { field: 'vendor', headerName: 'VENDOR', width: 200 },
  { field: 'mxn', headerName: 'MXN / UNIT', width: 120 },
  { field: 'dollar', headerName: 'DOLLAR / UNIT', width: 130 },
  { field: 'total', headerName: 'TOTAL USD', width: 120 },
  { field: 'stock', headerName: 'STOCK', width: 100 },
  { field: 'comments', headerName: 'COMMENTS', width: 250 },
  { field: 'released', headerName: 'RELEASED DATE', width: 140 },
];

export default function Registers() {
  const [rows, setRows] = useState<GridRowsProp>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDevices() {
      try {
        const devices = await getDevices();
        setRows(
          devices.map((device) => ({
            id: device.id,
            mtl: device.mtl ?? '',
            partNumber: device.part_num ?? '',
            description: device.description,
            quantity: device.quantity ?? '',
            unit: device.unit ?? '',
            manufacturer: device.manufacturer ?? '',
            vendor: device.vendor ?? '',
            mxn: device.mxn_per_unit ?? '',
            dollar: device.usd_per_unit ?? '',
            total: device.total_usd ?? '',
            stock: device.stock ?? '',
            comments: device.comments ?? '',
            released: device.released_date ?? '',
          })),
        );
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'No se pudieron cargar los dispositivos.',
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadDevices();
  }, []);

  return (
    <div className="registers" style={styleSheet.registers}>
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
          <div style={styleSheet.main}>
            {isLoading && <p role="status">Cargando dispositivos…</p>}
            {error && <p role="alert">{error}</p>}
            {!isLoading && !error && rows.length === 0 && (
              <p>No hay dispositivos registrados.</p>
            )}
            <div className="tables" style={styleSheet.tables}>
              <Table rows={rows} columns={columns} />
            </div>
          </div>
        </Box>
      </div>
    </div>
  );
}

const styleSheet: {layout: React.CSSProperties; main: React.CSSProperties; tables: React.CSSProperties; registers: React.CSSProperties;} = {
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
  registers: {
    width: '100%',
    height: '100%',
  },
};
