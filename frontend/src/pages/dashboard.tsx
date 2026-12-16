import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import type { tableProps } from '../components/types.tsx';
import { useEffect } from 'react';
import { useState } from 'react';
import Table from '../components/table.tsx'
import Header from '../components/header.tsx'
import Sidebar from '../components/sidebar.tsx'

const rows: GridRowsProp = [
    {id: 1, partNumber: "NP-001", dispositive: "sensor", description: "SENSOR INDUCTIVO PNP 24V 8MM M12"},
    {id: 2, partNumber: "NP-002", dispositive: "cable", description: "Descripción 2"},
    {id: 3, partNumber: "NP-003", dispositive: "breaker", description: "Descripción 3"},
];

const columns: GridColDef[] = [
    {field: "partNumber", headerName: "NO. de Parte", width: 150},
    {field: "dispositive", headerName: "Dispositivo", width: 150},
    {field: "description", headerName: "Descripción", width: 150}, 
]

export default function Dashboard() {

    const [items, setUseState] = useState<tableProps>({ rows: rows, columns: columns });

    useEffect(() => {
        setUseState({ rows: rows, columns: columns });
    }, []);

    return (
        <div className='dashboard' style={styleSheet.dashboard}>
            <Header />
            <div className="sidebar" style={styleSheet.tables}>
                <Sidebar />
            </div>
            
            <div className="tables" style={styleSheet.tables}>
                <Table rows={items.rows} columns={items.columns} />
            </div>

            
        </div>
    )
}


const styleSheet: { tables: React.CSSProperties; sidebar: React.CSSProperties; dashboard: React.CSSProperties;} = {
    tables: {
        width: '70%',
        display: "flex",
        alignItems: "flex-start"
    },
    sidebar: {
        boxSizing: "border-box",
        flex: "0 0 20%",
        height: "100vh"
    },
    dashboard: {
        

    }

   
}