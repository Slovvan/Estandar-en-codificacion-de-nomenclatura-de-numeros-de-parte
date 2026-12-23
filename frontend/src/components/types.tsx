import type {GridColDef, GridRowsProp, GridRowId, GridRowModel, GridRowModesModel } from '@mui/x-data-grid';
import type { ChangeEvent } from 'react';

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

type JsonValue =
    | string
    | number
    | boolean
    | null
    | JsonValue[]
    | { [key: string]: JsonValue };

type DeviceResponse = {
  id: string;
  mtl: number | null;
  type_id: string | null;
  part_num: string | null;
  field_values: { [key: string]: JsonValue };
  description: string;
  original_description: string;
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
  updated_by: number;
  updated_at: string;
};

type CreateDeviceInput = {
  mtl?: number | null;
  typeId?: string | null;
  partNum?: string | null;
  fieldValues: { [key: string]: JsonValue };
  description: string;
  originalDescription: string;
  quantity?: string | null;
  unit?: string | null;
  manufacturer?: string | null;
  vendor?: string | null;
  mxnPerUnit?: string | null;
  usdPerUnit?: string | null;
  totalUsd?: string | null;
  stock?: string | null;
  comments?: string | null;
  releasedDate?: string | null;
};

type UpdateDeviceInput = Partial<CreateDeviceInput>;

type DeleteResponse = {
  id: string;
  deleted: true;
};

type DeviceTypeResponse = {
    id: string;
    name: string;
    prefix: string | null;
    separator: string;
    schemaVersion: string;
    active: boolean;
}

type DeviceTypeFieldsResponse = {
    id: string;
    name: string;
    dataType: string;
    unit: string;
    options: string[] | null;
    sampleValue: string;
    uppercase: boolean;
    required: boolean;
    inDescription: boolean;
    generalEditable: boolean;
    position: number;
    active: boolean;
};

type LogResponse = {
    id: string;
    createdAt: string;
    user_id: number;
    entity: string;
    entity_id: string;
    action: string;
    old_data: JsonValue | null;
    new_data: JsonValue | null;
}

type CreateTypeInput = {
  name: string;
  prefix?: string | null;
  separator: string;
  schemaVersion: string;
  active?: boolean;
};

type UpdateTypeInput = Partial<CreateTypeInput>;

type CreateFieldInput = {
  typeId: string;
  label: string;
  dataType: string;
  unit?: string | null;
  options?: JsonValue | null;
  uppercase: boolean;
  required: boolean;
  inDescription: boolean;
  generalEditable: boolean;
  position: number;
  active: boolean;
};

type UpdateFieldInput = Partial<Omit<CreateFieldInput, 'typeId'>>;

type FieldDefinitionResponse = {
  id: string;
  type_id: string;
  label: string;
  data_type: string;
  unit: string | null;
  options: JsonValue | null;
  uppercase: boolean;
  required: boolean;
  in_description: boolean;
  general_editable: boolean;
  position: number;
  active: boolean;
};

type TypeResponse = {
  id: string;
  name: string;
  prefix: string | null;
  separator: string;
  schema_version: string;
  active: boolean;
};

type ImportDevicesResponse = {
  importedDevices: number;
  fileName: string;
};

type DeviceFormValues = {
  mtl: string;
  partNum: string;
  quantity: string;
  unit: string;
  manufacturer: string;
  vendor: string;
  mxnPerUnit: string;
  usdPerUnit: string;
  totalUsd: string;
  stock: string;
  comments: string;
  releasedDate: string;
};

type FieldDraft = Omit<TypeField, 'dataType'> & {
  dataType: string;
  active: boolean;
  position: number;
};

type TypeDraft = {
  name: string;
  prefix: string;
  separator: string;
  fields: FieldDraft[];
};

type EditingDescriptionProps = {
  deviceTypes: DeviceTypeResponse[];
  selectedTypeId: string;
  deviceTypeFields: DeviceTypeFieldsResponse[];
  fieldValues: Record<string, string>;
  isLoadingTypes: boolean;
  isLoadingFields: boolean;
  isSaving: boolean;
  onTypeChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  onFieldValueChange: (fieldId: string, event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,) => void;
  onCreateType: () => void;
};

type EditingTableProps = {
  rows: GridRowModel[];
  columns: GridColDef[];
  onUpdateRow: (row: GridRowModel, oldRow: GridRowModel) => Promise<GridRowModel>;
  onDeleteRow: (id: string) => void | Promise<void>;
  onError: (error: unknown) => void;
};

type ActionsCellProps = {
  id: GridRowId;
  rowModesModel: GridRowModesModel;
  setRowModesModel: React.Dispatch<React.SetStateAction<GridRowModesModel>>;
  onDeleteRow: (id: string) => void | Promise<void>;
};

export type {
    Row,
    columns,
    Props,
    tableProps,
    FieldDataType,
    TypeField,
    FieldDraft,
    TypeDraft,
    DeviceField,
    DeviceType,
    ExtraField,
    ReleasedDate,
    AuthenticatedUser,
    LoginResponse,
    JsonValue,
    DeviceResponse,
    CreateDeviceInput,
    UpdateDeviceInput,
    DeleteResponse,
    DeviceTypeResponse,
    DeviceTypeFieldsResponse,
    LogResponse,
    CreateTypeInput,
    CreateFieldInput,
    UpdateTypeInput,
    UpdateFieldInput,
    FieldDefinitionResponse,
    TypeResponse,
    ImportDevicesResponse,
    DeviceFormValues,
    EditingDescriptionProps,
    EditingTableProps,
    ActionsCellProps
};