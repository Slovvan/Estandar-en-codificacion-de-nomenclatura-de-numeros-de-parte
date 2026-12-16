import { z } from 'zod';
import {
  NonEmptyUpdateMessage,
  PositiveBigIntStringSchema,
} from '../common/schema-primitives.js';

const typeFields = {
  name: z.string().trim().min(1).max(1000),
  prefix: z.string().trim().max(1000).nullable().optional(),
  separator: z.string().max(100),
  schemaVersion: PositiveBigIntStringSchema,
  active: z.boolean(),
};

export const CreateTypeSchema = z
  .object({
    ...typeFields,
    active: typeFields.active.default(false),
  })
  .strict();

export const UpdateTypeSchema = z
  .object(typeFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: NonEmptyUpdateMessage,
  });

export type CreateTypeInput = z.infer<typeof CreateTypeSchema>;
export type UpdateTypeInput = z.infer<typeof UpdateTypeSchema>;