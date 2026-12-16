import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../prisma/db.js';
import type { CreateUserInput, UpdateUserInput, LoginUserSInput } from './users.schema.js';
import { hashPassword } from './password-hasher.js';

@Injectable()
export class UsersService {
  private readonly publicUserFields = [
    'id',
    'name',
    'email',
    'role',
    'active',
    'createdAt',
  ] as const;

  async findAll() {
    return db.orm.public.User.select(...this.publicUserFields).all();
  }

  async findOne(user: LoginUserSInput){
    const userExists = db.orm.public.User.where({ email: user.email, password_hash: user.password }).first()

    if (!userExists){
      throw new NotFoundException(`Credentials are invalid`);
    }

    return "signed in"
  }

  async create(user: CreateUserInput) {
    const password_hash = await hashPassword(user.password);

    return db.orm.public.User.select(...this.publicUserFields).create({
      name: user.name,
      email: user.email,
      password_hash,
      role: user.role,
      active: user.active,
    });
  }

  async update(userId: number, updates: UpdateUserInput) {
    const existing = await db.orm.public.User.where({ id: userId }).first();
    if (!existing) {
      throw new NotFoundException(`User ${userId} was not found`);
    }

    const updateData = {
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.email !== undefined && { email: updates.email }),
      ...(updates.role !== undefined && { role: updates.role }),
      ...(updates.active !== undefined && { active: updates.active }),
      ...(updates.password !== undefined && {
        password_hash: await hashPassword(updates.password),
      }),
    };

    return db.orm.public.User.select(...this.publicUserFields)
      .where({ id: userId })
      .update(updateData);
  }

  async updateActive(userId: number, active: boolean) {
    const user = await db.orm.public.User.where({ id: userId }).first();
    if (!user) {
      throw new NotFoundException(`User ${userId} was not found`);
    }

    return db.orm.public.User.select(...this.publicUserFields)
      .where({ id: userId })
      .update({ active });
  }

  async remove(userId: number) {
    const user = await db.orm.public.User.where({ id: userId }).first();
    if (!user) {
      throw new NotFoundException(`User ${userId} was not found`);
    }

    const [hasDevices, hasFiles, hasAuditLogs] = await Promise.all([
      db.orm.public.Device.where({ updated_by: userId }).first(),
      db.orm.public.Device_file.where({ uploaded_by: userId }).first(),
      db.orm.public.log.where({ user_id: userId }).first(),
    ]);

    if (hasDevices || hasFiles || hasAuditLogs) {
      throw new ConflictException(
        'User has related records; deactivate the account instead',
      );
    }

    await db.orm.public.User.where({ id: userId }).delete();
    return { id: userId, deleted: true };
  }
}
