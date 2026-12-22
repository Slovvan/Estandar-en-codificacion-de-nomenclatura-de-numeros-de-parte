import type { GridColDef, GridRowsProp } from '@mui/x-data-grid';
import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import ClippedDrawer from '../components/drawer.tsx';
import Table from '../components/table.tsx';
import { getLogs } from '../lib/logs.api.ts';

const columns: GridColDef[] = [
  { field: 'entity', headerName: 'Entity', width: 100 },
  { field: 'action', headerName: 'Action', width: 100 },
  { field: 'createdAt', headerName: 'Date', width: 300 },
  { field: 'userId', headerName: 'User ID', width: 80 },
];
export default function Logs() {
  const [rows, setRows] = useState<GridRowsProp>([]);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadLogs() {
      try {
        const logs = await getLogs();
        setRows(
          logs.map((log) => ({
            id: log.id,
            createdAt: log.createdAt,
            entity: log.entity ?? '',
            action: log.action ?? '',
            userId: log.user_id,
          })),
        );
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'No se pudieron cargar los logs.',
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadLogs();
  }, []);

  return (
    <div className="logs" style={styleSheet.logs}>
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
            {isLoading && <p role="status">Cargando logs</p>}
            {error && <p role="alert">{error}</p>}
            {!isLoading && !error && rows.length === 0 && (
              <p>No hay logs registrados.</p>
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

const styleSheet: {layout: React.CSSProperties; main: React.CSSProperties; tables: React.CSSProperties; logs: React.CSSProperties;} = {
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
  logs: {
    width: '100%',
    height: '100%',
  },
};
