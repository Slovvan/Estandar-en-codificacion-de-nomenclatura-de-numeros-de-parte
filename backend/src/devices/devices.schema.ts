import { z } from 'zod';
import {
  JsonValueSchema,
  NonEmptyUpdateMessage,
  PositiveBigIntStringSchema,
  PositiveIntSchema,
} from '../common/schema-primitives.js';

const deviceFields = {
  typeId: PositiveBigIntStringSchema,
  partNum: z.string().trim().max(100).nullable().optional(),
  fieldValues: z.record(z.string(), JsonValueSchema),
  description: z.string().trim().min(1).max(500),
  originalDescription: z.string().trim().min(1).max(1000),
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
    typeId: z.bigint().positive(),
    fieldValues: deviceFields.fieldValues.default({}),
    updatedBy: PositiveIntSchema,
  })
  .strict();

export const UpdateDeviceSchema = z
  .object(deviceFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: NonEmptyUpdateMessage,
  });

export type CreateDeviceInput = z.infer<typeof CreateDeviceSchema>;
export type DeviceRecordInput = z.infer<typeof DeviceRecordSchema>;
export type UpdateDeviceInput = z.infer<typeof UpdateDeviceSchema>;