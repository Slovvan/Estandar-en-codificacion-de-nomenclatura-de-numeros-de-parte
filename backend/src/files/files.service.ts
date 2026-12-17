import { Injectable, NotFoundException } from '@nestjs/common';
import { LogRecordSchema } from '../log/log.schema.js';
import { db } from '../prisma/db.js';
import {
  DeviceFileRecordSchema,
  type CreateDeviceFileInput,
  type UpdateFileInput,
} from './files.schema.js';

@Injectable()
export class FilesService {
  async create(file: CreateDeviceFileInput, deviceId: bigint, uploaderId: number) {
    const record = DeviceFileRecordSchema.parse({
      ...file,
      deviceId,
      uploadedBy: uploaderId,
    });

    const created = await db.transaction(async (tx) => {
      const created = await tx.orm.public.Device_file.create({
        device_id: record.deviceId,
        file_name: record.fileName,
        storage_path: record.storagePath,
        size_bytes: record.sizeBytes,
        uploaded_by: record.uploadedBy,
      });

      const audit = LogRecordSchema.parse({
        entity: 'Device_file',
        entityId: created.id,
        action: 'CREATE',
        newData: this.toAuditData(created),
        userId: record.uploadedBy,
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
    const files = await db.orm.public.Device_file.all();
    return files.map((file) => this.toResponse(file));
  }

  async findOne(fileId: bigint) {
    const file = await db.orm.public.Device_file.where({ id: fileId }).first();
    return file ? this.toResponse(file) : null;
  }

  async findByDevice(deviceId: bigint) {
    const deviceExists = await db.orm.public.Device
      .where({ id: deviceId })
      .first();
    if (!deviceExists) {
      throw new NotFoundException('Device was not found');
    }

    const files = await db.orm.public.Device_file
      .where({ device_id: deviceId })
      .all();
    return files.map((file) => this.toResponse(file));
  }

  async updateFile(
    updates: UpdateFileInput,
    fileId: bigint,
    actorUserId: number,
  ) {
    const updatedData = {
      ...(updates.fileName !== undefined && { file_name: updates.fileName }),
      ...(updates.storagePath !== undefined && {
        storage_path: updates.storagePath,
      }),
      ...(updates.sizeBytes !== undefined && { size_bytes: updates.sizeBytes }),
    };

    const updated = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device_file
        .where({ id: fileId })
        .first();
      if (!existing) {
        throw new NotFoundException('File was not found');
      }

      await tx.orm.public.Device_file.where({ id: fileId }).update(updatedData);

      const updated = await tx.orm.public.Device_file
        .where({ id: fileId })
        .first();
      if (!updated) {
        throw new NotFoundException('File was not found');
      }

      const audit = LogRecordSchema.parse({
        entity: 'Device_file',
        entityId: fileId,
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

  async delete(fileId: bigint, actorUserId: number) {
    return db.transaction(async (tx) => {
      const existing = await tx.orm.public.Device_file
        .where({ id: fileId })
        .first();
      if (!existing) {
        throw new NotFoundException('File was not found');
      }

      await tx.orm.public.Device_file.where({ id: fileId }).delete();

      const audit = LogRecordSchema.parse({
        entity: 'Device_file',
        entityId: fileId,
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

      return { id: fileId.toString(), deleted: true };
    });
  }

  private toAuditData<
    T extends {
      id: bigint;
      device_id: bigint;
      file_name: string;
      size_bytes: bigint;
      storage_path: string;
      uploaded_by: number;
    },
  >(file: T) {
    return {
      id: file.id.toString(),
      device_id: file.device_id.toString(),
      file_name: file.file_name,
      size_bytes: file.size_bytes.toString(),
      storage_path: file.storage_path,
      uploaded_by: file.uploaded_by,
    };
  }

  private toResponse<
    T extends { id: bigint; device_id: bigint; size_bytes: bigint },
  >(file: T) {
    return {
      ...file,
      id: file.id.toString(),
      device_id: file.device_id.toString(),
      size_bytes: file.size_bytes.toString(),
    };
  }
}
