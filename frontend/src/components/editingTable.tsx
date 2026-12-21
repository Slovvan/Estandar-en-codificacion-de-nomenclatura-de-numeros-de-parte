import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import type {tableProps} from './types.js';
import { useState } from 'react';
import { DataGrid } from '@mui/x-data-grid';

export default function EditingTable(props: { row: GridRowsProp, column: GridColDef[]} ) {
    const [data, setData] = useState<tableProps>({rows: props.row, columns: props.column})

    return (
        <div>

        </div>
    )

}