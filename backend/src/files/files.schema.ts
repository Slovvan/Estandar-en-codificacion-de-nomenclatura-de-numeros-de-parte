import { z } from 'zod';
import {
  NonNegativeBigIntStringSchema,
  PositiveBigIntStringSchema,
  PositiveIntSchema,
} from '../common/schema-primitives.js';

export const CreateDeviceFileSchema = z
  .object({
    deviceId: PositiveBigIntStringSchema,
  })
  .strict();

export const DeviceFileRecordSchema = z
  .object({
    deviceId: PositiveBigIntStringSchema,
    fileName: z.string().trim().min(1).max(255),
    storagePath: z.string().trim().min(1).max(2048),
    sizeBytes: NonNegativeBigIntStringSchema,
    uploadedBy: PositiveIntSchema,
  })
  .strict();

export type CreateDeviceFileInput = z.infer<typeof CreateDeviceFileSchema>;
export type DeviceFileRecordInput = z.infer<typeof DeviceFileRecordSchema>;