import { z } from 'zod';
import {
  JsonValueSchema,
  NonEmptyUpdateMessage,
  PositiveBigIntStringSchema,
} from '../common/schema-primitives.js';

const fieldDefinitionFields = {
  typeId: PositiveBigIntStringSchema,
  label: z.string().trim().min(1).max(200),
  dataType: z.string().trim().min(1).max(50),
  unit: z.string().trim().max(50).nullable().optional(),
  options: JsonValueSchema.nullable().optional(),
  uppercase: z.boolean(),
  required: z.boolean(),
  inDescription: z.boolean(),
  generalEditable: z.boolean(),
  position: z.number().int().min(0).max(2_147_483_647),
  active: z.boolean(),
};

export const CreateFieldDefinitionSchema = z
  .object(fieldDefinitionFields)
  .strict();

export const UpdateFieldDefinitionSchema = z
  .object(fieldDefinitionFields)
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: NonEmptyUpdateMessage,
  });

export type CreateFieldDefinitionInput = z.infer<typeof CreateFieldDefinitionSchema>;
export type UpdateFieldDefinitionInput = z.infer<typeof UpdateFieldDefinitionSchema>;
