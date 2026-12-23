import { Divider, TextField } from '@mui/material';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import ClippedDrawer from '../components/drawer.tsx';

export default function Imports() {
  return (
    <div style={styleSheet.layout}>
      <ClippedDrawer />
      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, p: 3 }}>
        <Toolbar />
        <Typography component="h1" variant="h5" sx={{ mb: 2 }}>
          Importar dispositivos
        </Typography>
        <Typography sx={{ mb: 2 }}>
          Importa un Archvio CSV o Copia y Pega en el Campo de Texto
        </Typography>
        <TextField fullWidth label="Campos para importar" multiline minRows={4} disabled />
        <Divider sx={{ my: 2 }} />
        <input type="file" accept=".xlsx" disabled />
      </Box>
    </div>
  );
}

const styleSheet: { layout: React.CSSProperties } = {
  layout: {
    width: '100%',
    minHeight: '100vh',
    display: 'flex',
    backgroundColor: 'white',
  },
};
