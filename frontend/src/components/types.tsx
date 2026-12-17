import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';

type tableProps = {
    rows: GridRowsProp;
    columns: GridColDef[];
};

type Row = {
    id: number | string;
    partNumber: string;
    dispositive: string;
    description: string;
};

type columns = {
    field: string;
    headerName: string;
    width: number;
};

type Props = {
    rows: Row[];
    columns: columns[];
};

export type { Row, columns, Props, tableProps };