import { z } from 'zod';
import {
  JsonValueSchema,
  PositiveBigIntStringSchema,
  PositiveIntSchema,
} from '../common/schema-primitives.js';

export const AuditableEntities = [
  'Device',
  'Device_type',
  'field_definition',
  'Device_file',
] as const;

const logEventFields = {
  entity: z.enum(AuditableEntities),
  entityId: PositiveBigIntStringSchema,
  action: z.string().trim().min(1).max(50),
  oldData: JsonValueSchema.nullable().optional(),
  newData: JsonValueSchema.nullable().optional(),
};

export const CreateLogSchema = z.object(logEventFields).strict();

export const LogRecordSchema = z
  .object({
    ...logEventFields,
    userId: PositiveIntSchema,
  })
  .strict();

export type CreateLogInput = z.infer<typeof CreateLogSchema>;
export type LogRecordInput = z.infer<typeof LogRecordSchema>;