import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import { DataGrid } from '@mui/x-data-grid';


export default function Table(props: { rows: GridRowsProp; columns: GridColDef[] }) {
    return (
        <div style={styleSheet.table}>
            <DataGrid
                    rows={props.rows}
                    columns={props.columns}
                    showToolbar
            />
        </div>
    )
}

const styleSheet: { table: React.CSSProperties;} = {
    table: {
        width: '100%',
        height: '100%',
        backgroundColor: "white"
    },
}