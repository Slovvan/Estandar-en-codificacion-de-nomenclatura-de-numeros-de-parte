import { Injectable, NotFoundException } from '@nestjs/common';
import { db } from '../prisma/db.js';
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

    const created = await db.orm.public.Device.create({
      type_id: record.typeId,
      part_num: record.partNum ?? null,
      field_values: record.fieldValues,
      description: record.description,
      original_description: record.originalDescription,
      updated_by: record.updatedBy,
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

    await db.orm.public.Device.where({ id }).update(updateData);

    const updated = await db.orm.public.Device.where({ id }).first();
    if (!updated) {
      throw new NotFoundException(`Device ${id.toString()} was not found`);
    }

    return this.toResponse(updated);
  }

  async delete(id: bigint) {
    const existing = await db.orm.public.Device.where({ id }).first();
    if (!existing) {
      throw new NotFoundException(`Device ${id.toString()} was not found`);
    }

    await db.orm.public.Device.where({ id }).delete();
    return { id: id.toString(), deleted: true };
  }

  private toResponse<T extends { id: bigint; type_id: bigint }>(device: T) {
    return {
      ...device,
      id: device.id.toString(),
      type_id: device.type_id.toString(),
    };
  }
}
