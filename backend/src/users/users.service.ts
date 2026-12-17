import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { db } from '../prisma/db.js';
import type {
  CreateUserInput,
  RegisterUserInput,
  UpdateUserInput,
} from './users.schema.js';
import { hashPassword, verifyPassword } from './password-hasher.js';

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

  async register(input: RegisterUserInput) {
    const password_hash = await hashPassword(input.password);

    return db.orm.public.User.select(...this.publicUserFields).create({
      name: input.name,
      email: input.email,
      password_hash,
      role: 'user',
      active: false,
    });
  }

  async authenticate(email: string, password: string) {
    const user = await db.orm.public.User.where({ email }).first();
    if (
      !user ||
      !user.active ||
      !user.password_hash ||
      !(await verifyPassword(password, user.password_hash))
    ) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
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

    await this.ensureAnActiveAdminRemains(
      existing,
      updates.role ?? existing.role,
      updates.active ?? existing.active,
    );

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

    await this.ensureAnActiveAdminRemains(user, user.role, active);

    return db.orm.public.User.select(...this.publicUserFields)
      .where({ id: userId })
      .update({ active });
  }

  async delete(userId: number) {
    const user = await db.orm.public.User.where({ id: userId }).first();
    if (!user) {
      throw new NotFoundException(`User ${userId} was not found`);
    }

    await this.ensureAnActiveAdminRemains(user, 'deleted', false);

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

  private async ensureAnActiveAdminRemains(
    current: { id: number; role: string; active: boolean },
    nextRole: string,
    nextActive: boolean,
  ) {
    if (
      current.role !== 'admin' ||
      !current.active ||
      (nextRole === 'admin' && nextActive)
    ) {
      return;
    }

    const activeAdmins = await db.orm.public.User
      .where({ role: 'admin', active: true })
      .all();
    if (activeAdmins.length <= 1) {
      throw new ConflictException(
        'Cannot deactivate, demote, or delete the last active administrator',
      );
    }
  }
}
