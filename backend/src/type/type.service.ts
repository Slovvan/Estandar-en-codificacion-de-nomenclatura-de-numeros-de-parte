import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { db } from '../prisma/db.js';
import type { CreateTypeInput, UpdateTypeInput } from './type.schema.js';

@Injectable()
export class TypeService {
  async create(type: CreateTypeInput) {
    const created = await db.orm.public.Device_type.create({
      name: type.name,
      prefix: type.prefix,
      separator: type.separator,
      schema_version: type.schemaVersion,
      active: type.active,
    });

    return this.toResponse(created);
  }

  async findAll() {
    const types = await db.orm.public.Device_type.all();
    return types.map((type) => this.toResponse(type));
  }

  async findOne(typeId: bigint) {
    const type = await db.orm.public.Device_type.where({ id: typeId }).first();
    if (!type) {
      throw new NotFoundException('Type was not found');
    }

    return this.toResponse(type);
  }

  async update(typeId: bigint, updates: UpdateTypeInput) {
    const existing = await db.orm.public.Device_type
      .where({ id: typeId })
      .first();
    if (!existing) {
      throw new NotFoundException('Type was not found');
    }

    const updateData = {
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.prefix !== undefined && { prefix: updates.prefix }),
      ...(updates.separator !== undefined && { separator: updates.separator }),
      ...(updates.schemaVersion !== undefined && {
        schema_version: updates.schemaVersion,
      }),
      ...(updates.active !== undefined && { active: updates.active }),
    };

    await db.orm.public.Device_type.where({ id: typeId }).update(updateData);

    const updated = await db.orm.public.Device_type
      .where({ id: typeId })
      .first();
    if (!updated) {
      throw new NotFoundException('Type was not found');
    }

    return this.toResponse(updated);
  }

  async delete(typeId: bigint) {
    const existing = await db.orm.public.Device_type
      .where({ id: typeId })
      .first();
    if (!existing) {
      throw new NotFoundException('Type was not found');
    }

    const hasDevices = await db.orm.public.Device
      .where({ type_id: typeId })
      .first();
    if (hasDevices) {
      throw new ConflictException('Type has related devices');
    }

    await db.orm.public.field_definition
      .where({ type_id: typeId })
      .deleteAll();
    await db.orm.public.Device_type.where({ id: typeId }).delete();

    return { id: typeId.toString(), deleted: true };
  }

  private toResponse<T extends { id: bigint; schema_version: bigint }>(
    type: T,
  ) {
    return {
      ...type,
      id: type.id.toString(),
      schema_version: type.schema_version.toString(),
    };
  }
}
