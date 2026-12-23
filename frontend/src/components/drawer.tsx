import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import CssBaseline from '@mui/material/CssBaseline';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import { useNavigate } from 'react-router';
import { getAccessToken } from '../lib/api';

const drawerWidth = 240;

export default function ClippedDrawer() {
    const navigate = useNavigate();
    const token = getAccessToken()

    const handleNavigate = (text: string) => {
        navigate(`/${text}`)
    }
  return (
    <Box sx={{ display: 'flex' }}>
      <CssBaseline />
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
          <Typography style={styleSheet.header} noWrap component="div">
            <Toolbar disableGutters>
                <button style={styleSheet.logo}>Yaskawa</button>
            </Toolbar>
            <input style={styleSheet.searchBar} type="text" placeholder="Search..." />
                <div style={styleSheet.user}>
                    <button style={styleSheet.notificationButton}>
                        N
                    </button>
                    <button style={styleSheet.profileButton}>
                        P
                    </button>

                </div>
          </Typography>
           
      </AppBar>
      <Drawer
        variant="permanent"
        sx={{
          width: drawerWidth,
          flexShrink: 0,
          [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        <Toolbar />
        <Box style={styleSheet.sidebar} sx={{ overflow: 'auto' }}>
          <List>
            {['Dashboard', 'Registers', 'Create', 'Create-Type', 'Import/Export', (token ? 'Logs': '')].map((text, index) => (
              <ListItem key={text} disablePadding>
                <ListItemButton>
                  <ListItemText primary={text} onClick={() => handleNavigate(text)} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider />
          <footer style={styleSheet.logoutButton}>
            <p>© 2024 Yaskawa. All rights reserved.</p>
          </footer>
        </Box>
      </Drawer>
    </Box>
  );
}

const styleSheet: { sidebar: React.CSSProperties; header: React.CSSProperties; logo: React.CSSProperties; buttons: React.CSSProperties; button: React.CSSProperties, logoutButton: React.CSSProperties, searchBar: React.CSSProperties, user: React.CSSProperties, notificationButton: React.CSSProperties, profileButton: React.CSSProperties } = {
    sidebar: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: '#1C1CCB',
        padding: '20px',
        height: '100%',
        color:'#ffffff'
    },
    header: {
        boxSizing: "border-box",
        display: "flex",
        alignItems: "center",
        gap: "clamp(8px, 1.5vw, 20px)",
        padding: "0 24px 0 0",
        backgroundColor: "#1c1ccb",
    },
    logo: {
        marginLeft: 0,
        width: "100%",
        padding: "10px",
        border: "none",
        backgroundColor: " #fff",
        color: "#1c1ccb",
        cursor: "pointer",
        fontFamily: "Arial",
        fontSize: "clamp(24px, 5vw, 52.5px)",
        fontWeight: "bold",
        lineHeight: "1.1"
    },
    buttons: {
        display: 'flex',
        flexDirection: "column",
        gap: '10px',
    },
    button: {
        display: 'block',
        width: '100%',
        padding: '10px',
        border: 'none',
        backgroundColor: '#1C1CCB',
        color: '#ffffff',
        cursor: 'pointer',
    },
    logoutButton:{
        alignItems: "flex-end",
        justifyContent: "flex-end",
        marginBottom: "20px",
        bottom: '20px',
        width: '100%',
    },
    searchBar: {
        boxSizing: "border-box",
        flex: "0 1 30%",
        minWidth: 0,
        padding: "10px",
        border: "none",
        borderRadius: "25px",
        backgroundColor: "#fff",
        color: "#000000",
        fontSize: "16px",
    },
    user: {
        display: "flex",
        flex: "0 1 20%",
        justifyContent: "center",
        gap: "8px",
    },

    notificationButton: {
        padding: "10px",
        justifyContent: "flex-end",
        alignItems: "flex-end",
        border: "none",
        borderRadius: "50px",
        backgroundColor: "#fff",
        color: "#1c1ccb",
        fontSize: "16px",
    },

    profileButton: {
        padding: "10px",
        border: "none",
        borderRadius: "50px",
        backgroundColor: "#fff",
        color: "#1c1ccb",
        fontSize: "16px",
    },

}
