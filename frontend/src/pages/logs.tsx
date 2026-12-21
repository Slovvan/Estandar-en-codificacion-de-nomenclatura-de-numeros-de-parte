import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import type { tableProps } from '../components/types.tsx';
import { useEffect, useState } from 'react';
import Table from '../components/table.tsx'
import ClippedDrawer from '../components/drawer.tsx';
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";

const rows: GridRowsProp = [
    {id: 1, date: "12/18/2026", member: "XXXXX", event: "Actualización de Descripción", dispositive: "SENSOR INDUCTIVO PNP 24V 8MM M12"},
    {id: 1, date: "12/18/2026", member: "XXXXX", event: "Actualización de Descripción", dispositive: "SENSOR INDUCTIVO PNP 24V 8MM M12"},
    {id: 1, date: "12/18/2026", member: "XXXXX", event: "Actualización de Descripción", dispositive: "SENSOR INDUCTIVO PNP 24V 8MM M12"},
];

const columns: GridColDef[] = [
    {field: "date", headerName: "Fecha", width: 150},
    {field: "member", headerName: "Miembro", width: 150},
    {field: "event", headerName: "Evento", width: 300},
    {field: "dispositive", headerName: "Dispositivo", width: 300}, 
]

export default function Dashboard() {

    const [items, setItems] = useState<tableProps>({ rows: rows, columns: columns });

    useEffect(() => {
        setItems({ rows: rows, columns: columns });
    }, []);

    const getItems = async() => {
        //call to database to obtain
    }

    return (
        <div className='dashboard' style={styleSheet.dashboard}>
             <ClippedDrawer></ClippedDrawer>
                <Box component="main"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        p: 3,
                    }}>
            <Toolbar />
            <div className="tables" style={styleSheet.tables}><Table rows={items.rows} columns={items.columns} /></div>
            </Box>
        </div>
    )
}
const styleSheet: { tables: React.CSSProperties; sidebar: React.CSSProperties; dashboard: React.CSSProperties;} = {
    tables: {
        width: '100%',
        display: "flex",
        justifyContent: "center",
        backgroundColor: "white"
    },
    sidebar: {
    },
    dashboard: {
        

    }

   
}