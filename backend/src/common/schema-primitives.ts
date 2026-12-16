import { z } from 'zod';

export const PositiveBigIntStringSchema = z
  .string()
  .regex(/^[1-9]\d*$/, 'Expected a positive integer string')
  .transform((value) => BigInt(value));

export const NonNegativeBigIntStringSchema = z
  .string()
  .regex(/^(0|[1-9]\d*)$/, 'Expected a non-negative integer string')
  .transform((value) => BigInt(value));

export const PositiveIntSchema = z
  .number()
  .int()
  .min(1)
  .max(2_147_483_647);

export const JsonValueSchema = z.json();

export const NonEmptyUpdateMessage = 'Provide at least one field to update';
