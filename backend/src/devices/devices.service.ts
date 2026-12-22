import { Injectable, NotFoundException } from '@nestjs/common';
import { LogRecordSchema } from '../log/log.schema.js';
import { db } from '../prisma/db.js';
import {
  DeviceRecordSchema,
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
        mtl: record.mtl ?? null,
        type_id: record.typeId ?? null,
        part_num: record.partNum ?? null,
        field_values: record.fieldValues,
        description: record.description,
        original_description: record.originalDescription,
        quantity: record.quantity ?? null,
        unit: record.unit ?? null,
        manufacturer: record.manufacturer ?? null,
        vendor: record.vendor ?? null,
        mxn_per_unit: record.mxnPerUnit ?? null,
        usd_per_unit: record.usdPerUnit ?? null,
        total_usd: record.totalUsd ?? null,
        stock: record.stock ?? null,
        comments: record.comments ?? null,
        released_date: record.releasedDate ?? null,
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

  async findOne(id: bigint) {
    const device = await db.orm.public.Device.where({ id }).first();
    if (!device) {
      throw new NotFoundException(`Device ${id.toString()} was not found`);
    }

    return this.toResponse(device);
  }

  async update(id: bigint, updates: UpdateDeviceInput, actorUserId: number) {
    const updated = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device.where({ id }).first();
      if (!existing) {
        throw new NotFoundException(`Device ${id.toString()} was not found`);
      }

      const updateData = {
        ...(updates.mtl !== undefined && { mtl: updates.mtl }),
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
        ...(updates.quantity !== undefined && { quantity: updates.quantity }),
        ...(updates.unit !== undefined && { unit: updates.unit }),
        ...(updates.manufacturer !== undefined && {
          manufacturer: updates.manufacturer,
        }),
        ...(updates.vendor !== undefined && { vendor: updates.vendor }),
        ...(updates.mxnPerUnit !== undefined && {
          mxn_per_unit: updates.mxnPerUnit,
        }),
        ...(updates.usdPerUnit !== undefined && {
          usd_per_unit: updates.usdPerUnit,
        }),
        ...(updates.totalUsd !== undefined && { total_usd: updates.totalUsd }),
        ...(updates.stock !== undefined && { stock: updates.stock }),
        ...(updates.comments !== undefined && { comments: updates.comments }),
        ...(updates.releasedDate !== undefined && {
          released_date: updates.releasedDate,
        }),
        updated_by: actorUserId,
      };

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
      mtl: number | null;
      type_id: bigint | null;
      part_num: string | null;
      field_values: unknown;
      description: string;
      original_description: string;
      quantity: string | null;
      unit: string | null;
      manufacturer: string | null;
      vendor: string | null;
      mxn_per_unit: string | null;
      usd_per_unit: string | null;
      total_usd: string | null;
      stock: string | null;
      comments: string | null;
      released_date: string | null;
      updated_by: number;
      updated_at: Date;
    },
  >(device: T) {
    return {
      ...device,
      id: device.id.toString(),
      type_id: device.type_id?.toString() ?? null,
      updated_at: device.updated_at.toISOString(),
    };
  }

  private toResponse<
    T extends {
      id: bigint;
      type_id: bigint | null;
    },
  >(device: T) {
    return {
      ...device,
      id: device.id.toString(),
      type_id: device.type_id?.toString() ?? null,
    };
  }
}
