import 'dotenv/config';
import { db } from '../prisma/db.js';
import { hashPassword } from './password-hasher.js';

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is required`);
  }

  return value;
}

async function bootstrapAdmin(): Promise<void> {
  const name = requiredEnvironmentValue('ADMIN_NAME');
  const email = requiredEnvironmentValue('ADMIN_EMAIL').toLowerCase();
  const password = requiredEnvironmentValue('ADMIN_PASSWORD');
  if (password.length < 8 || password.length > 128) {
    throw new Error('ADMIN_PASSWORD must be between 8 and 128 characters');
  }

  const existingAdmin = await db.orm.public.User.where({ role: 'admin' }).first();
  if (existingAdmin) {
    throw new Error('An admin account already exists; refusing to replace it');
  }

  const password_hash = await hashPassword(password);
  const existingUser = await db.orm.public.User.where({ email }).first();
  if (existingUser) {
    await db.orm.public.User.where({ id: existingUser.id }).update({
      name,
      password_hash,
      role: 'admin',
      active: true,
    });
  } else {
    await db.orm.public.User.create({
      name,
      email,
      password_hash,
      role: 'admin',
      active: true,
    });
  }

  console.log(`Administrator account ready for ${email}`);
}

try {
  await bootstrapAdmin();
} catch (error) {
  console.error('Admin bootstrap failed:', error);
  process.exitCode = 1;
} finally {
  await db.close();
}
