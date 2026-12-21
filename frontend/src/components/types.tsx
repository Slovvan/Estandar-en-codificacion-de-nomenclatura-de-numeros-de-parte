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

type FieldDataType = 'Texto' | 'Números' | 'Lista de Opciones';

type TypeField = {
    id: string;
    name: string;
    dataType: FieldDataType;
    unit: string;
    options: string;
    sampleValue: string;
    uppercase: boolean;
    required: boolean;
    inDescription: boolean;
    generalEditable: boolean;
};

type TypeDraft = {
    name: string;
    prefix: string;
    separator: string;
    fields: TypeField[];
};

type DeviceField = {
    id: string;
    name: string;
    dataType: 'Texto' | 'Números' | 'Lista de Opciones';
    unit: string;
    options: string[] | null;
    sampleValue: string;
    uppercase: boolean;
    required: boolean;
    inDescription: boolean;
};

type DeviceType = {
    id: string;
    name: string;
    prefix: string;
    separator: string;
    fields: DeviceField[];
};

type ExtraField = {
    id: string;
    name: string;
    value: string;
};

type ReleasedDate = {
    day: number;
    month: number;
    year: number;
};

type AuthenticatedUser = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type LoginResponse = {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  user: AuthenticatedUser;
};

type DeviceResponse = {
  id: string;
  mtl: number | null;
  part_num: string | null;
  description: string;
  quantity: string | null;
  unit: string | null;
  manufacturer: string | null;
  vendor: string | null;
  mxn_per_unit: string | null;
  usd_per_unit: string | null;
  total_usd: string | null;
  stock: string | null;
  comments: string | null;
  released_date: string | null;
};

export type { Row, columns, Props, tableProps, FieldDataType, TypeField, TypeDraft, DeviceField, DeviceType, ExtraField, ReleasedDate,  };
export type { AuthenticatedUser, LoginResponse, DeviceResponse };