import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import ExcelJS from 'exceljs';
import { basename, extname } from 'node:path';
import { LogRecordSchema } from '../log/log.schema.js';
import { db } from '../prisma/db.js';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const REQUIRED_HEADERS = [
  'MTL',
  'PART NUMBER',
  'DESCRIPTION',
  'CTD',
  'UNIT',
  'MANUFACTURER',
  'VENDOR',
  'MXN / UNIT',
  'DOLLAR / UNIT',
  'TOTAL USD',
  'STOCK',
  'COMMENTS',
  'RELEASED DATE',
] as const;

type MaterialRow = {
  mtl: number | null;
  partNum: string | null;
  description: string;
  quantity: string | null;
  unit: string | null;
  manufacturer: string | null;
  vendor: string | null;
  mxnPerUnit: string | null;
  usdPerUnit: string | null;
  totalUsd: string | null;
  stock: string | null;
  comments: string | null;
  releasedDate: string | null;
};

export type WorkbookUpload = {
  originalname: string;
  buffer: Buffer;
};

@Injectable()
export class ImportService {
  async importDevices(file: WorkbookUpload | undefined, actorUserId: number) {
    const { fileName, materials } = await this.parseWorkbook(file);
    await db.transaction(async (tx) => {
      for (const material of materials) {
        const device = await tx.orm.public.Device.create({
          mtl: material.mtl,
          type_id: null,
          part_num: material.partNum,
          field_values: {},
          description: material.description,
          original_description: material.description,
          quantity: material.quantity,
          unit: material.unit,
          manufacturer: material.manufacturer,
          vendor: material.vendor,
          mxn_per_unit: material.mxnPerUnit,
          usd_per_unit: material.usdPerUnit,
          total_usd: material.totalUsd,
          stock: material.stock,
          comments: material.comments,
          released_date: material.releasedDate,
          updated_by: actorUserId,
        });

        const deviceAudit = LogRecordSchema.parse({
          entity: 'Device',
          entityId: device.id,
          action: 'CREATE',
          newData: this.toDeviceAuditData(device),
          userId: actorUserId,
        });
        await tx.orm.public.log.create({
          user_id: deviceAudit.userId,
          entity: deviceAudit.entity,
          entity_id: deviceAudit.entityId,
          action: deviceAudit.action,
          old_data: deviceAudit.oldData,
          new_data: deviceAudit.newData,
        });
      }
    });

    return {
      importedDevices: materials.length,
      fileName,
    };
  }

  private async parseWorkbook(file: WorkbookUpload | undefined) {
    if (!file || !Buffer.isBuffer(file.buffer) || file.buffer.length === 0) {
      throw new BadRequestException('An .xlsx workbook file is required');
    }
    if (file.buffer.length > MAX_FILE_SIZE) {
      throw new BadRequestException('The workbook exceeds the 10 MB limit');
    }

    const fileName = basename(file.originalname);
    if (extname(fileName).toLowerCase() !== '.xlsx') {
      throw new BadRequestException('Only .xlsx workbooks are supported');
    }
    if (file.buffer[0] !== 0x50 || file.buffer[1] !== 0x4b) {
      throw new BadRequestException('The uploaded file is not a valid .xlsx');
    }

    const workbook = new ExcelJS.Workbook();
    try {
      const workbookData = new ArrayBuffer(file.buffer.byteLength);
      new Uint8Array(workbookData).set(file.buffer);
      await workbook.xlsx.load(workbookData);
    } catch {
      throw new BadRequestException('The uploaded .xlsx workbook is invalid');
    }

    const worksheet = workbook.worksheets[0];
    if (!worksheet) {
      throw new BadRequestException('The workbook does not contain a sheet');
    }

    const headerRow = worksheet.getRow(1);
    const columns = new Map<string, number>();
    headerRow.eachCell((cell, column) => {
      const header = this.cellText(cell.value).replace(/\s+/g, ' ').toUpperCase();
      if (header) {
        columns.set(header, column);
      }
    });
    const missingHeaders = REQUIRED_HEADERS.filter(
      (header) => !columns.has(header),
    );
    if (missingHeaders.length > 0) {
      throw new BadRequestException(
        `Workbook is missing required columns: ${missingHeaders.join(', ')}`,
      );
    }

    const materials: MaterialRow[] = [];
    const materialNumbers = new Set<number>();
    for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
      const row = worksheet.getRow(rowNumber);
      const raw = (header: (typeof REQUIRED_HEADERS)[number]) =>
        this.cellValue(row.getCell(columns.get(header)!).value);
      const mtlValue = raw('MTL');
      const partNumValue = raw('PART NUMBER');
      const descriptionValue = raw('DESCRIPTION');

      if (!this.cellText(partNumValue) && !this.cellText(descriptionValue)) {
        continue;
      }

      const description = this.cellText(descriptionValue);
      if (!description) {
        throw new BadRequestException(
          `Row ${rowNumber} contains a material without DESCRIPTION`,
        );
      }

      const mtl = this.parseMtl(mtlValue, rowNumber);
      if (mtl !== null) {
        if (materialNumbers.has(mtl)) {
          throw new BadRequestException(
            `MTL ${mtl} appears more than once in the workbook`,
          );
        }
        materialNumbers.add(mtl);
      }

      materials.push({
        mtl,
        partNum: this.optionalText(partNumValue),
        description,
        quantity: this.decimal(raw('CTD'), 12, 3, 'CTD', rowNumber),
        unit: this.optionalText(raw('UNIT')),
        manufacturer: this.optionalText(raw('MANUFACTURER')),
        vendor: this.optionalText(raw('VENDOR')),
        mxnPerUnit: this.decimal(
          raw('MXN / UNIT'),
          14,
          4,
          'MXN / UNIT',
          rowNumber,
        ),
        usdPerUnit: this.decimal(
          raw('DOLLAR / UNIT'),
          14,
          4,
          'DOLLAR / UNIT',
          rowNumber,
        ),
        totalUsd: this.decimal(
          raw('TOTAL USD'),
          14,
          2,
          'TOTAL USD',
          rowNumber,
        ),
        stock: this.decimal(raw('STOCK'), 14, 3, 'STOCK', rowNumber),
        comments: this.optionalText(raw('COMMENTS')),
        releasedDate: this.date(raw('RELEASED DATE'), rowNumber),
      });
    }

    if (materials.length === 0) {
      throw new BadRequestException('The workbook contains no material rows');
    }

    return { fileName, materials };
  }

  private cellValue(value: ExcelJS.CellValue): unknown {
    if (value === null || value === undefined || value === '') {
      return null;
    }
    if (typeof value === 'object' && 'formula' in value) {
      return value.result ?? null;
    }
    return value;
  }

  private cellText(value: unknown): string {
    if (value === null || value === undefined) {
      return '';
    }
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      return String(value).trim();
    }
    if (value instanceof Date) {
      return value.toISOString();
    }
    if (typeof value === 'object' && value !== null && 'text' in value) {
      return typeof value.text === 'string' ? value.text.trim() : '';
    }
    if (typeof value === 'object' && value !== null && 'richText' in value) {
      const richText = value.richText;
      if (Array.isArray(richText)) {
        return richText.map((item) => String(item.text ?? '')).join('').trim();
      }
    }
    return '';
  }

  private optionalText(value: unknown): string | null {
    const text = this.cellText(value);
    return text || null;
  }

  private parseMtl(value: unknown, rowNumber: number): number | null {
    if (value === null) {
      return null;
    }
    const text = this.cellText(value);
    if (!/^\d+$/.test(text)) {
      throw new BadRequestException(`MTL in row ${rowNumber} must be an integer`);
    }
    const mtl = Number(text);
    if (!Number.isSafeInteger(mtl) || mtl < 1 || mtl > 2_147_483_647) {
      throw new BadRequestException(`MTL in row ${rowNumber} is out of range`);
    }
    return mtl;
  }

  private decimal(
    value: unknown,
    precision: number,
    scale: number,
    header: string,
    rowNumber: number,
  ): string | null {
    if (value === null) {
      return null;
    }
    const text = this.cellText(value);
    const match = /^(\d+)(?:\.(\d+))?$/.exec(text);
    const fraction = match?.[2] ?? '';
    if (
      !match ||
      fraction.length > scale ||
      match[1]!.length > precision - scale
    ) {
      throw new BadRequestException(
        `${header} in row ${rowNumber} must be a non-negative number with at most ${scale} decimal places`,
      );
    }
    return text;
  }

  private date(value: unknown, rowNumber: number): string | null {
    if (value === null) {
      return null;
    }

    let date: Date;
    if (value instanceof Date) {
      date = value;
    } else if (typeof value === 'number' && Number.isFinite(value)) {
      date = new Date(Date.UTC(1899, 11, 30) + value * 86_400_000);
    } else {
      const text = this.cellText(value);
      date = new Date(text);
    }
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(
        `RELEASED DATE in row ${rowNumber} is not a valid date`,
      );
    }
    return date.toISOString().slice(0, 10);
  }

  private toDeviceAuditData<
    T extends {
      id: bigint;
      type_id: bigint | null;
      updated_at: Date;
    },
  >(device: T) {
    return {
      ...device,
      id: device.id.toString(),
      type_id: device.type_id?.toString() ?? null,
      updated_at: device.updated_at.toISOString(),
    };
  }
}
