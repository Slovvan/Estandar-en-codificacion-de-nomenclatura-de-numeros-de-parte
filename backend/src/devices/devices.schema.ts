import { z } from 'zod';
import {
  JsonValueSchema,
  NonEmptyUpdateMessage,
  PositiveBigIntStringSchema,
  PositiveIntSchema,
} from '../common/schema-primitives.js';

const decimalStringSchema = (precision: number, scale: number) =>
  z
    .string()
    .regex(
      new RegExp(
        `^\\d{1,${precision - scale}}(?:\\.\\d{1,${scale}})?$`,
      ),
    );

const deviceFields = {
  mtl: z.number().int().positive().max(2_147_483_647).nullable().optional(),
  typeId: PositiveBigIntStringSchema.nullable().optional(),
  partNum: z.string().trim().max(100).nullable().optional(),
  fieldValues: z.record(z.string(), JsonValueSchema),
  description: z.string().trim().min(1).max(500),
  originalDescription: z.string().trim().min(1).max(1000),
  quantity: decimalStringSchema(12, 3).nullable().optional(),
  unit: z.string().trim().max(30).nullable().optional(),
  manufacturer: z.string().trim().max(255).nullable().optional(),
  vendor: z.string().trim().max(255).nullable().optional(),
  mxnPerUnit: decimalStringSchema(14, 4).nullable().optional(),
  usdPerUnit: decimalStringSchema(14, 4).nullable().optional(),
  totalUsd: decimalStringSchema(14, 2).nullable().optional(),
  stock: decimalStringSchema(14, 3).nullable().optional(),
  comments: z.string().max(10_000).nullable().optional(),
  releasedDate: z.iso.date().nullable().optional(),
};

export const CreateDeviceSchema = z
  .object({
    ...deviceFields,
    fieldValues: deviceFields.fieldValues.default({}),
  })
  .strict();

export const DeviceRecordSchema = z
  .object({
    ...deviceFields,
    typeId: z.bigint().positive().nullable().optional(),
    fieldValues: deviceFields.fieldValues.default({}),
    updatedBy: PositiveIntSchema,
  })
  .strict();

const editableDeviceFields = {
  mtl: deviceFields.mtl,
  typeId: deviceFields.typeId,
  partNum: deviceFields.partNum,
  fieldValues: deviceFields.fieldValues,
  description: deviceFields.description,
  originalDescription: deviceFields.originalDescription,
  quantity: deviceFields.quantity,
  unit: deviceFields.unit,
  manufacturer: deviceFields.manufacturer,
  vendor: deviceFields.vendor,
  mxnPerUnit: deviceFields.mxnPerUnit,
  usdPerUnit: deviceFields.usdPerUnit,
  totalUsd: deviceFields.totalUsd,
  stock: deviceFields.stock,
  comments: deviceFields.comments,
  releasedDate: deviceFields.releasedDate,
};

export const UpdateDeviceSchema = z
  .object(editableDeviceFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: NonEmptyUpdateMessage,
  });

export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;
export type DeviceRecordInput = z.infer<typeof DeviceRecordSchema>;
export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;