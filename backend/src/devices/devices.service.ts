import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../prisma/db.js';
import { LogRecordSchema } from '../log/log.schema.js';
import { DeviceRecordSchema,
  type CreateDeviceInput,
  type UpdateDeviceInput,
} from './devices.schema.js';

@Injectable()
export class DevicesService {
  async create(device: CreateDeviceInput, actorUserId: number) {
    const record = DeviceRecordSchema.parse({
      ...device,
      updatedBy: actorUserId,
    });

    const created = await db.transaction(async (tx) => {
      const created = await tx.orm.public.Device.create({
        type_id: record.typeId,
        part_num: record.partNum ?? null,
        field_values: record.fieldValues,
        description: record.description,
        original_description: record.originalDescription,
        updated_by: record.updatedBy,
      });

      const audit = LogRecordSchema.parse({
        entity: 'Device',
        entityId: created.id,
        action: 'CREATE',
        newData: this.toAuditData(created),
        userId: record.updatedBy,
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
    const devices = await db.orm.public.Device.all();
    return devices.map((device) => this.toResponse(device));
  }

  async update(id: bigint, updates: UpdateDeviceInput, actorUserId: number) {
    const updateData = {
      ...(updates.typeId !== undefined && { type_id: updates.typeId }),
      ...(updates.partNum !== undefined && { part_num: updates.partNum }),
      ...(updates.fieldValues !== undefined && {
        field_values: updates.fieldValues,
      }),
      ...(updates.description !== undefined && {
        description: updates.description,
      }),
      ...(updates.originalDescription !== undefined && {
        original_description: updates.originalDescription,
      }),
      updated_by: actorUserId,
    };

    const updated = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device.where({ id }).first();
      if (!existing) {
        throw new NotFoundException(`Device ${id.toString()} was not found`);
      }

      await tx.orm.public.Device.where({ id }).update(updateData);

      const updated = await tx.orm.public.Device.where({ id }).first();
      if (!updated) {
        throw new NotFoundException(`Device ${id.toString()} was not found`);
      }

      const audit = LogRecordSchema.parse({
        entity: 'Device',
        entityId: id,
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

  async delete(id: bigint, actorUserId: number) {
    return db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device.where({ id }).first();
      if (!existing) {
        throw new NotFoundException(`Device ${id.toString()} was not found`);
      }

      await tx.orm.public.Device.where({ id }).delete();

      const audit = LogRecordSchema.parse({
        entity: 'Device',
        entityId: id,
        action: 'DELETE',
        oldData: this.toAuditData(existing),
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

      return { id: id.toString(), deleted: true };
    });
  }

  private toAuditData<
    T extends {
      id: bigint;
      type_id: bigint;
      part_num: string | null;
      field_values: unknown;
      description: string;
      original_description: string;
      updated_by: number;
    },
  >(device: T) {
    return {
      id: device.id.toString(),
      type_id: device.type_id.toString(),
      part_num: device.part_num,
      field_values: device.field_values,
      description: device.description,
      original_description: device.original_description,
      updated_by: device.updated_by,
    };
  }

  private toResponse<T extends { id: bigint; type_id: bigint }>(device: T) {
    return {
      ...device,
      id: device.id.toString(),
      type_id: device.type_id.toString(),
    };
  }
}
