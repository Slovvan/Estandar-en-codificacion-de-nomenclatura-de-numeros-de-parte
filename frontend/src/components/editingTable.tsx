import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import SvgIcon from '@mui/material/SvgIcon';
import type { EditingTableProps, ActionsCellProps } from './types';
import type {GridColDef, GridEventListener, GridRowModel, GridRowModesModel, GridRenderCellParams } from '@mui/x-data-grid';
import { DataGrid, GridRowEditStopReasons, GridRowModes} from '@mui/x-data-grid';

function EditIcon() {
  return (
    <SvgIcon fontSize="small">
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zm17.71-10.04a1 1 0 0 0 0-1.42l-2.5-2.5a1 1 0 0 0-1.42 0l-1.83 1.83 3.75 3.75 2-1.66z" />
    </SvgIcon>
  );
}

function DeleteIcon() {
  return (
    <SvgIcon fontSize="small">
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </SvgIcon>
  );
}

function SaveIcon() {
  return (
    <SvgIcon fontSize="small">
      <path d="M17 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V7l-4-4zm-5 16a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm3-10H5V5h10v4z" />
    </SvgIcon>
  );
}

function CancelIcon() {
  return (
    <SvgIcon fontSize="small">
      <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z" />
    </SvgIcon>
  );
}

function ActionsCell({
  id,
  rowModesModel,
  setRowModesModel,
  onDeleteRow,
}: ActionsCellProps) {
  const isEditing = rowModesModel[id]?.mode === GridRowModes.Edit;

  if (isEditing) {
    return (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        <Button
          type="button"
          size="small"
          aria-label="Guardar cambios"
          title="Guardar cambios"
          sx={{ minWidth: 32, px: 0.5 }}
          onClick={(event) => {
            event.stopPropagation();
            setRowModesModel((current) => ({
              ...current,
              [id]: { mode: GridRowModes.View },
            }));
          }}
        >
          <SaveIcon />
        </Button>
        <Button
          type="button"
          size="small"
          aria-label="Cancelar edición"
          title="Cancelar edición"
          sx={{ minWidth: 32, px: 0.5 }}
          onClick={(event) => {
            event.stopPropagation();
            setRowModesModel((current) => ({
              ...current,
              [id]: { mode: GridRowModes.View, ignoreModifications: true },
            }));
          }}
        >
          <CancelIcon />
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      <Button
        type="button"
        size="small"
        aria-label="Editar fila"
        title="Editar fila"
        sx={{ minWidth: 32, px: 0.5 }}
        onClick={(event) => {
          event.stopPropagation();
          setRowModesModel((current) => ({
            ...current,
            [id]: { mode: GridRowModes.Edit },
          }));
        }}
      >
        <EditIcon />
      </Button>
      <Button
        type="button"
        size="small"
        color="error"
        aria-label="Eliminar fila"
        title="Eliminar fila"
        sx={{ minWidth: 32, px: 0.5 }}
        onClick={(event) => {
          event.stopPropagation();
          void onDeleteRow(String(id));
        }}
      >
        <DeleteIcon />
      </Button>
    </Box>
  );
}

export default function EditingTable({ rows, columns, onUpdateRow, onDeleteRow, onError,}: EditingTableProps) {
  const [rowModesModel, setRowModesModel] = useState<GridRowModesModel>({});

  const handleRowEditStop: GridEventListener<'rowEditStop'> = (params, event) => {
    if (params.reason === GridRowEditStopReasons.rowFocusOut) {
      event.defaultMuiPrevented = true;
    }
  };

  const processRowUpdate = (row: GridRowModel, oldRow: GridRowModel) =>
    onUpdateRow(row, oldRow);

  const actionColumn: GridColDef = {
    field: 'actions',
    headerName: 'ACCIONES',
    width: 90,
    sortable: false,
    filterable: false,
    disableExport: true,
    headerClassName: 'sticky-actions-header',
    cellClassName: 'sticky-actions-cell',
    renderCell: (params: GridRenderCellParams) => (
      <ActionsCell
        id={params.id}
        rowModesModel={rowModesModel}
        setRowModesModel={setRowModesModel}
        onDeleteRow={onDeleteRow}
      />
    ),
  };
  const gridColumns = [...columns, actionColumn];
  const columnBufferPx = gridColumns.reduce(
    (width, column) => width + (column.width ?? 150),
    0,
  );

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: 500,
        '& .sticky-actions-cell, & .sticky-actions-header': {
          position: 'sticky !important',
          right: '0 !important',
          zIndex: 2,
          backgroundColor: 'background.paper',
          boxShadow: '-2px 0 4px rgba(0, 0, 0, 0.12)',
        },
        '& .sticky-actions-header': {
          zIndex: 4,
        },
      }}
    >
      <DataGrid
        rows={rows}
        columns={gridColumns}
        showToolbar
        columnBufferPx={columnBufferPx}
        editMode="row"
        rowModesModel={rowModesModel}
        onRowModesModelChange={setRowModesModel}
        onRowEditStop={handleRowEditStop}
        processRowUpdate={processRowUpdate}
        onProcessRowUpdateError={onError}
      />
    </Box>
  );
}