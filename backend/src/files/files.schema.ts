import { z } from 'zod';
import {
  NonEmptyUpdateMessage,
  NonNegativeBigIntStringSchema,
  PositiveIntSchema,
} from '../common/schema-primitives.js';

const storagePathSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((path) => {
    const normalized = path.replaceAll('\\', '/');
    return (
      !normalized.startsWith('/') &&
      !/^[a-zA-Z]:/.test(normalized) &&
      !normalized.split('/').includes('..') &&
      !normalized.includes('\0')
    );
  }, 'Storage path must be a safe relative path');

const fileMetadataFields = {
  fileName: z.string().trim().min(1).max(255),
  storagePath: storagePathSchema,
  sizeBytes: NonNegativeBigIntStringSchema,
};

export const CreateDeviceFileSchema = z
  .object(fileMetadataFields)
  .strict();

export const DeviceFileRecordSchema = z
  .object({
    deviceId: z.bigint().positive(),
    fileName: fileMetadataFields.fileName,
    storagePath: fileMetadataFields.storagePath,
    sizeBytes: z.bigint().nonnegative(),
    uploadedBy: PositiveIntSchema,
  })
  .strict();

export const UpdateFileSchema = z
  .object(fileMetadataFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: NonEmptyUpdateMessage,
  });

export type CreateDeviceFileInput = z.infer<typeof CreateDeviceFileSchema>;
export type DeviceFileRecordInput = z.infer<typeof DeviceFileRecordSchema>;
export type UpdateFileInput = z.infer<typeof UpdateFileSchema>;