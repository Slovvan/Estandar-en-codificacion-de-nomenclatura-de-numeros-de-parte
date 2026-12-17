import { z } from 'zod';

export const RegisterSchema = z
  .object({
    name: z.string().trim().min(1).max(1000),
    email: z.string().trim().email().max(320).toLowerCase(),
    password: z.string().min(8).max(128),
  })
  .strict();

export const LoginSchema = z
  .object({
    email: z.string().trim().email().max(320).toLowerCase(),
    password: z.string().min(1).max(128),
  })
  .strict();

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
