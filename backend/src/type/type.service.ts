import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { db } from '../prisma/db.js';
import { LogRecordSchema } from '../log/log.schema.js';
import type { CreateTypeInput, UpdateTypeInput } from './type.schema.js';

@Injectable()
export class TypeService {
  async create(type: CreateTypeInput, actorUserId: number) {
    const created = await db.transaction(async (tx) => {
    const created = await tx.orm.public.Device_type.create({
      name: type.name,
      prefix: type.prefix,
      separator: type.separator,
      schema_version: type.schemaVersion,
      active: type.active,
    });

    const audit = LogRecordSchema.parse({
      entity: 'Device_type',
      entityId: created.id,
      action: 'CREATE',
      newData: this.toAuditData(created),
      userId: actorUserId,
    });

    await tx.orm.public.log.create({
      user_id: audit.userId,
      entity: audit.entity,
      entity_id: audit.entityId,
      action: audit.action,
      old_data: audit.oldData,
      new_data: audit.newData,
    });
    return created;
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

  async update(typeId: bigint, updates: UpdateTypeInput, actorUserId: number) {
    const updatedData = {
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.prefix !== undefined && { prefix: updates.prefix }),
      ...(updates.separator !== undefined && { separator: updates.separator }),
      ...(updates.schemaVersion !== undefined && {
        schema_version: updates.schemaVersion,
      }),
      ...(updates.active !== undefined && { active: updates.active }),
    };

    const updated = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device_type
        .where({ id: typeId })
        .first();
      if (!existing) {
        throw new NotFoundException('Type was not found');
      }

      await tx.orm.public.Device_type
        .where({ id: typeId })
        .update(updatedData);

      const updated = await tx.orm.public.Device_type
        .where({ id: typeId })
        .first();
      if (!updated) {
        throw new NotFoundException('Type was not found');
      }

      const audit = LogRecordSchema.parse({
        entity: 'Device_type',
        entityId: typeId,
        action: 'UPDATE',
        oldData: this.toAuditData(existing),
        newData: this.toAuditData(updated),
        userId: actorUserId,
      });

      await tx.orm.public.log.create({
        user_id: audit.userId,
        entity: audit.entity,
        entity_id: audit.entityId,
        action: audit.action,
        old_data: audit.oldData,
        new_data: audit.newData,
      });
      return updated;
    });

    return this.toResponse(updated);
  }

  async delete(typeId: bigint, actorUserId: number) {
    return db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device_type
        .where({ id: typeId })
        .first();
      if (!existing) {
        throw new NotFoundException('Type was not found');
      }

      const hasDevices = await tx.orm.public.Device
        .where({ type_id: typeId })
        .first();
      if (hasDevices) {
        throw new ConflictException('Type has related devices');
      }

      const existingFields = await tx.orm.public.field_definition
        .where({ type_id: typeId })
        .all();

      const typeAudit = LogRecordSchema.parse({
        entity: 'Device_type',
        entityId: typeId,
        action: 'DELETE',
        oldData: this.toAuditData(existing),
        userId: actorUserId,
      });
      await tx.orm.public.log.create({
        user_id: typeAudit.userId,
        entity: typeAudit.entity,
        entity_id: typeAudit.entityId,
        action: typeAudit.action,
        old_data: typeAudit.oldData,
        new_data: typeAudit.newData,
      });

      for (const field of existingFields) {
        const fieldAudit = LogRecordSchema.parse({
          entity: 'field_definition',
          entityId: field.id,
          action: 'DELETE',
          oldData: this.toFieldAuditData(field),
          userId: actorUserId,
        });
        await tx.orm.public.log.create({
          user_id: fieldAudit.userId,
          entity: fieldAudit.entity,
          entity_id: fieldAudit.entityId,
          action: fieldAudit.action,
          old_data: fieldAudit.oldData,
          new_data: fieldAudit.newData,
        });
      }

      await tx.orm.public.Device_type.where({ id: typeId }).delete();
      return { id: typeId.toString(), deleted: true };
    });
  }

  private toAuditData<
    T extends {
      id: bigint;
      name: string;
      prefix: string | null;
      separator: string;
      schema_version: bigint;
      active: boolean;
    },
  >(type: T) {
    return {
      id: type.id.toString(),
      name: type.name,
      prefix: type.prefix,
      separator: type.separator,
      schema_version: type.schema_version.toString(),
      active: type.active,
    };
  }

  private toFieldAuditData<
    T extends {
      id: bigint;
      type_id: bigint;
      label: string;
      data_type: string;
      unit: string | null;
      options: unknown;
      uppercase: boolean;
      required: boolean;
      in_description: boolean;
      general_editable: boolean;
      position: number;
      active: boolean;
    },
  >(field: T) {
    return {
      id: field.id.toString(),
      type_id: field.type_id.toString(),
      label: field.label,
      data_type: field.data_type,
      unit: field.unit,
      options: field.options,
      uppercase: field.uppercase,
      required: field.required,
      in_description: field.in_description,
      general_editable: field.general_editable,
      position: field.position,
      active: field.active,
    };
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
