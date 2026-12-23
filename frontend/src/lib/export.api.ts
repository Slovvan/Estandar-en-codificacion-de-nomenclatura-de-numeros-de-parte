import { getDevices } from './device.api';
import type { DeviceResponse } from '../components/types';

export type DeviceExportFormat = 'csv' | 'json';

const CSV_COLUMNS: Array<[keyof DeviceResponse, string]> = [
  ['mtl', 'MTL'],
  ['part_num', 'PART NUMBER'],
  ['description', 'DESCRIPTION'],
  ['quantity', 'CTD'],
  ['unit', 'UNIT'],
  ['manufacturer', 'MANUFACTURER'],
  ['vendor', 'VENDOR'],
  ['mxn_per_unit', 'MXN / UNIT'],
  ['usd_per_unit', 'DOLLAR / UNIT'],
  ['total_usd', 'TOTAL USD'],
  ['stock', 'STOCK'],
  ['comments', 'COMMENTS'],
  ['released_date', 'RELEASED DATE'],
];

function toCsvCell(value: unknown) {
  const rawText = value === null || value === undefined ? '' : String(value);
  const text =
    typeof value === 'string' && /^[\s\u0000-\u001f]*[=+\-@]/.test(rawText)
      ? `'${rawText}`
      : rawText;
  return `"${text.replaceAll('"', '""')}"`;
}

function buildCsv(devices: DeviceResponse[]) {
  const header = CSV_COLUMNS.map(([, title]) => toCsvCell(title)).join(',');
  const rows = devices.map((device) =>
    CSV_COLUMNS.map(([key]) => toCsvCell(device[key])).join(','),
  );
  return [header, ...rows].join('\r\n');
}

export async function downloadDevices( format: DeviceExportFormat = 'csv',): Promise<void> {
  const devices = await getDevices();
  const content =
    format === 'json'
      ? JSON.stringify(devices, null, 2)
      : buildCsv(devices);
  const mimeType = format === 'json' ? 'application/json' : 'text/csv;charset=utf-8';
  const extension = format;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `devices.${extension}`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
