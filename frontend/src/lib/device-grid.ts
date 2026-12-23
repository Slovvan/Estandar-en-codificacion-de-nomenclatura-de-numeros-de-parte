import type { GridRowModel } from '@mui/x-data-grid';
import type { DeviceResponse, UpdateDeviceInput } from '../components/types';
import { updateDevice } from './device.api';

export function toDeviceGridRow(device: DeviceResponse): GridRowModel {
  return {
    id: device.id,
    mtl: device.mtl ?? '',
    partNumber: device.part_num ?? '',
    description: device.description,
    quantity: device.quantity ?? '',
    unit: device.unit ?? '',
    manufacturer: device.manufacturer ?? '',
    vendor: device.vendor ?? '',
    mxn: device.mxn_per_unit ?? '',
    dollar: device.usd_per_unit ?? '',
    total: device.total_usd ?? '',
    stock: device.stock ?? '',
    comments: device.comments ?? '',
    released: device.released_date ?? '',
  };
}

function nullableString(value: unknown): string | null {
  if (value === null || value === undefined || value === '') return null;
  return String(value);
}

function nullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    throw new Error('MTL debe ser un número válido.');
  }
  return parsed;
}

function stringValue(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

export async function updateDeviceGridRow(
  row: GridRowModel,
  oldRow: GridRowModel,
): Promise<GridRowModel> {
  const updates: UpdateDeviceInput = {};

  if (stringValue(row.mtl) !== stringValue(oldRow.mtl)) {
    updates.mtl = nullableNumber(row.mtl);
  }
  if (stringValue(row.partNumber) !== stringValue(oldRow.partNumber)) {
    updates.partNum = nullableString(row.partNumber);
  }
  if (stringValue(row.description) !== stringValue(oldRow.description)) {
    updates.description = stringValue(row.description).trim();
  }
  if (stringValue(row.quantity) !== stringValue(oldRow.quantity)) {
    updates.quantity = nullableString(row.quantity);
  }
  if (stringValue(row.unit) !== stringValue(oldRow.unit)) {
    updates.unit = nullableString(row.unit);
  }
  if (stringValue(row.manufacturer) !== stringValue(oldRow.manufacturer)) {
    updates.manufacturer = nullableString(row.manufacturer);
  }
  if (stringValue(row.vendor) !== stringValue(oldRow.vendor)) {
    updates.vendor = nullableString(row.vendor);
  }
  if (stringValue(row.mxn) !== stringValue(oldRow.mxn)) {
    updates.mxnPerUnit = nullableString(row.mxn);
  }
  if (stringValue(row.dollar) !== stringValue(oldRow.dollar)) {
    updates.usdPerUnit = nullableString(row.dollar);
  }
  if (stringValue(row.total) !== stringValue(oldRow.total)) {
    updates.totalUsd = nullableString(row.total);
  }
  if (stringValue(row.stock) !== stringValue(oldRow.stock)) {
    updates.stock = nullableString(row.stock);
  }
  if (stringValue(row.comments) !== stringValue(oldRow.comments)) {
    updates.comments = nullableString(row.comments);
  }
  if (stringValue(row.released) !== stringValue(oldRow.released)) {
    updates.releasedDate = nullableString(row.released);
  }

  if (Object.keys(updates).length === 0) return oldRow;

  const updatedDevice = await updateDevice(String(row.id), updates);
  return toDeviceGridRow(updatedDevice);
}
