import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CssBaseline from '@mui/material/CssBaseline';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { useLocation, useNavigate } from 'react-router';
import { clearAccessToken, getAccessToken } from '../lib/api';

const drawerWidth = 240;

const navigationItems = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Registros', path: '/registers' },
  { label: 'Crear', path: '/create' },
  { label: 'Crear Tipo', path: '/create-Type' },
  { label: 'Import/Export', path: '/import/Export' },
  { label: 'Logs', path: '/logs', requiresAuthentication: true },
];

export default function ClippedDrawer() {
  const navigate = useNavigate();
  const location = useLocation();
  const hasAccessToken = getAccessToken() !== null;

  const handleLogout = () => {
    clearAccessToken();
    navigate('/login', { replace: true });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flex: `0 0 ${drawerWidth}px`,
        width: drawerWidth,
        minWidth: drawerWidth,
      }}
    >
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Box component="header" sx={styleSheet.header}>
          <Toolbar disableGutters>
            <button type="button" style={styleSheet.logo}>Yaskawa</button>
          </Toolbar>
          <input style={styleSheet.searchBar} type="text" placeholder="Search..." />
          <Box sx={styleSheet.user}>
            <button type="button" style={styleSheet.notificationButton}></button>
            <button type="button" style={styleSheet.profileButton}></button>
          </Box>
        </Box>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            height: '100dvh',
          },
        }}
      >
        <Toolbar />
        <Box
          component="nav"
          aria-label="Navegación principal"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            minHeight: 0,
            backgroundColor: '#1C1CCB',
            color: '#ffffff',
          }}
        >
          <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: 1 }}>
            <List>
              {navigationItems.filter((item) => !item.requiresAuthentication || hasAccessToken).map((item) => (
                  <ListItem key={item.path} disablePadding>
                    <ListItemButton
                      selected={location.pathname.toLowerCase() === item.path.toLowerCase()}
                      onClick={() => navigate(item.path)}
                      sx={{
                        borderRadius: 1,
                        color: 'inherit',
                        '&.Mui-selected': {
                          backgroundColor: 'rgba(255,255,255,0.2)',
                        },
                        '&.Mui-selected:hover, &:hover': {
                          backgroundColor: 'rgba(255,255,255,0.14)',
                        },
                      }}>
                      <ListItemText primary={item.label} />
                    </ListItemButton>
                  </ListItem>
                ))}
            </List>
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.25)' }} />
          <Box component="footer" sx={styleSheet.footer}>
            <Button name="logout" variant="outlined" fullWidth onClick={handleLogout} sx={{color: '#ffffff', borderColor: 'rgba(255,255,255,0.7)', mb: 1.5,}}>
              Cerrar sesión
            </Button>
            <Typography variant="caption" component="p" sx={styleSheet.legend}>
              © 2026 Yaskawa.
            </Typography>
            <Typography variant="caption" component="p" sx={styleSheet.legend}>
              All rights reserved.
            </Typography>
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
}

const styleSheet: {header: React.CSSProperties;logo: React.CSSProperties; searchBar: React.CSSProperties; user: React.CSSProperties; notificationButton: React.CSSProperties; profileButton: React.CSSProperties; footer: React.CSSProperties; legend: React.CSSProperties; } = {
  header: {
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    gap: 'clamp(8px, 1.5vw, 20px)',
    padding: '0 24px 0 0',
    backgroundColor: '#1c1ccb',
  },
  logo: {
    marginLeft: 0,
    width: '100%',
    padding: '10px',
    border: 'none',
    backgroundColor: '#fff',
    color: '#1c1ccb',
    cursor: 'pointer',
    fontFamily: 'Arial',
    fontSize: 'clamp(24px, 5vw, 52.5px)',
    fontWeight: 'bold',
    lineHeight: '1.1',
  },
  searchBar: {
    boxSizing: 'border-box',
    flex: '0 1 30%',
    minWidth: 0,
    padding: '10px',
    border: 'none',
    borderRadius: '25px',
    backgroundColor: '#fff',
    color: '#000',
    fontSize: '16px',
  },
  user: {
    display: 'flex',
    flex: '0 1 20%',
    justifyContent: 'flex-end',
    gap: '8px',
  },
  notificationButton: {
    display: 'flex',
    padding: '10px',
    border: 'none',
    borderRadius: '50px',
    backgroundColor: '#fff',
    color: '#1c1ccb',
    fontSize: '16px',
    justifyContent: 'flex-end',
  },
  profileButton: {
    display: 'flex',
    padding: '10px',
    border: 'none',
    borderRadius: '50px',
    backgroundColor: '#fff',
    color: '#1c1ccb',
    fontSize: '16px',
    justifyContent: 'flex-end',
  },
  footer: {
    flexShrink: 0,
    padding: '16px',
    textAlign: 'center',
  },
  legend: {
    margin: 0,
  },
};
