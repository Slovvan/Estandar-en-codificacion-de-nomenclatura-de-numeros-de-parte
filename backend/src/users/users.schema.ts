import { z } from 'zod';
import { NonEmptyUpdateMessage } from '../common/schema-primitives.js';

const nameSchema = z.string().trim().min(1).max(1000);
const emailSchema = z.string().trim().email().max(320).toLowerCase();
const passwordSchema = z.string().min(8).max(128);

export const RegisterUserSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export const LoginUserSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).max(128),
  })
  .strict();

export const CreateUserSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    role: z.string().trim().min(1).max(50).default('user'),
    active: z.boolean().default(false),
  })
  .strict();

export const UpdateUserSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    role: z.string().trim().min(1).max(50),
    active: z.boolean(),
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

export type RegisterUserInput = z.infer<typeof RegisterUserSchema>;
export type LoginUserInput = z.infer<typeof LoginUserSchema>;
export type CreateUserInput = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput = z.infer<typeof UpdateUserSchema>;
export type UpdateUserActiveInput = z.infer<typeof UpdateUserActiveSchema>;
