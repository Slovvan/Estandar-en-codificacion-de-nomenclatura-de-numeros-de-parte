import { z } from 'zod';
import { NonEmptyUpdateMessage } from '../common/schema-primitives.js';

const userFields = {
  name: z.string().trim().min(1).max(1000),
  email: z.string().trim().email().max(320),
  role: z.string().trim().min(1).max(50),
  active: z.boolean(),
};

export const CreateUserSchema = z
  .object({
    ...userFields,
    password: z.string().min(8).max(128),
    role: userFields.role.default('user'),
    active: userFields.active.default(false),
  })
  .strict();

  export const LoginUserSchema = z
  .object({
    ...userFields,
    password: z.string().min(8).max(128),
    active: userFields.active.default(true),
  })
  .strict();

export const UpdateUserSchema = z
  .object({
    ...userFields,
    password: z.string().min(8).max(128),
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: NonEmptyUpdateMessage,
  });

export const UpdateUserActiveSchema = z
  .object({ active: z.boolean() })
  .strict();

export const UserIdParamSchema = z
  .string()
  .regex(/^[1-9]\d*$/)
  .transform(Number)
  .pipe(z.number().int().min(1).max(2_147_483_647));

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type LoginUserSInput = z.infer<typeof LoginUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type UpdateUserActiveInput = z.infer<typeof UpdateUserActiveSchema>;