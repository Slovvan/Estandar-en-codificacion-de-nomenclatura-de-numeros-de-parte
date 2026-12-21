import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import type { tableProps } from '../components/types.tsx';
import { useEffect, useState } from 'react';
import Metrics from '../components/metrics.tsx';
import Table from '../components/table.tsx'
import ClippedDrawer from '../components/drawer.tsx';
import Toolbar from "@mui/material/Toolbar";
import Box from "@mui/material/Box";

const rows: GridRowsProp = [
    {id: 1, partNumber: "NP-001", description: 'RING CRIMPING TERMINAL, 4X0 CABLE, 1/2" MOUNTING HOLE, BARE', quantity: "4", unit: "EA", manufacturer: "EYP",
          vendor: "FUSIBLES PROTECCION", mxn: "", dollar: "", total: "", stock: "", comments: "", released: "7/9/2026",},
    {id: 2, partNumber: "NP-001", description: 'RING CRIMPING TERMINAL, 4X0 CABLE, 1/2" MOUNTING HOLE, BARE', quantity: "4", unit: "EA", manufacturer: "EYP",
          vendor: "FUSIBLES PROTECCION", mxn: "", dollar: "", total: "", stock: "", comments: "", released: "7/9/2026"},
    {id: 3, partNumber: "NP-001", description: 'RING CRIMPING TERMINAL, 4X0 CABLE, 1/2" MOUNTING HOLE, BARE', quantity: "4", unit: "EA", manufacturer: "EYP",
          vendor: "FUSIBLES PROTECCION", mxn: "", dollar: "", total: "", stock: "", comments: "", released: "7/9/2026"},
    {id: 4, partNumber: "NP-001", description: 'RING CRIMPING TERMINAL, 4X0 CABLE, 1/2" MOUNTING HOLE, BARE', quantity: "4", unit: "EA", manufacturer: "EYP",
          vendor: "FUSIBLES PROTECCION", mxn: "", dollar: "", total: "", stock: "", comments: "", released: "7/9/2026"},
    {id: 5, partNumber: "NP-001", description: 'RING CRIMPING TERMINAL, 4X0 CABLE, 1/2" MOUNTING HOLE, BARE', quantity: "4", unit: "EA", manufacturer: "EYP",
          vendor: "FUSIBLES PROTECCION", mxn: "", dollar: "", total: "", stock: "", comments: "", released: "7/9/2026"},
    {id: 6, partNumber: "NP-001", description: 'RING CRIMPING TERMINAL, 4X0 CABLE, 1/2" MOUNTING HOLE, BARE', quantity: "4", unit: "EA", manufacturer: "EYP",
          vendor: "FUSIBLES PROTECCION", mxn: "", dollar: "", total: "", stock: "", comments: "", released: "7/9/2026"},
];

const columns: GridColDef[] = [
    {field: "mtl", headerName: "MTL", width: 50},
    {field: "partNumber", headerName: "PART NUMBER", width: 100},
    {field: "description", headerName: "DESCRIPTION", width: 500}, 
    {field: "quantity", headerName: "CTD", width: 50},
    {field: "unit", headerName: "UNIT", width: 70},
    {field: "manufacturer", headerName: "MANUFACTURER", width: 150},
    {field: "vendor", headerName: "VENDOR", width: 200},
    {field: "mxn", headerName: " MXN / UNIT", width: 100},
    {field: "dollar", headerName: " DOLLAR / UNIT", width: 100},
    {field: "total", headerName: "TOTAL USD", width: 150},
    {field: "stock", headerName: "STOCK", width: 100},
    {field: "comments", headerName: "COMMENTS", width: 250},
    {field: "released", headerName: "RELEASED DATE", width: 100},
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
            <div style={styleSheet.layout }>
                <ClippedDrawer></ClippedDrawer>
                <Box component="main"
                    sx={{
                        flexGrow: 1,
                        minWidth: 0,
                        p: 3,
                    }}>
                    <Toolbar />
                    <div style={styleSheet.main}>
                        <div className="tables" style={styleSheet.tables}>
                            <Table rows={items.rows} columns={items.columns} />
                        </div>
                        <Metrics n={1} />
                    </div>
                </Box>
            </div>
        </div>
    )
}


const styleSheet: { layout: React.CSSProperties; main: React.CSSProperties; tables: React.CSSProperties; sidebar: React.CSSProperties; dashboard: React.CSSProperties;} = {
    layout: {
        width: "100%",
        height: '100%',
        display: "flex",
        backgroundColor: "white"
    },
    main: {
        display: "flex",
        flexDirection: "column",
        flex: 1,
        minWidth: 0
    },
    tables: {
        width: "100%",
        height: '100%',
        minWidth: 0
    },
    sidebar: {
        height: '100%'
    },
    dashboard: {
        width: "100%",
        height: '100%',
    }

   
}