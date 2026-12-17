import { Injectable, NotFoundException } from '@nestjs/common';
import { LogRecordSchema } from '../log/log.schema.js';
import { db } from '../prisma/db.js';
import type {
  CreateFieldDefinitionInput,
  UpdateFieldDefinitionInput,
} from './field.schema.js';

@Injectable()
export class FieldService {
  async create(field: CreateFieldDefinitionInput, actorUserId: number) {
    const created = await db.transaction(async (tx) => {
      const created = await tx.orm.public.field_definition.create({
        type_id: field.typeId,
        label: field.label,
        data_type: field.dataType,
        unit: field.unit,
        options: field.options,
        uppercase: field.uppercase,
        required: field.required,
        in_description: field.inDescription,
        general_editable: field.generalEditable,
        position: field.position,
        active: field.active,
      });

      const audit = LogRecordSchema.parse({
        entity: 'field_definition',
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

  async findAll(typeId: bigint) {
    const fields = await db.orm.public.field_definition
      .where({ type_id: typeId })
      .all();
    return fields.map((field) => this.toResponse(field));
  }

  async update(
    fieldId: bigint,
    updates: UpdateFieldDefinitionInput,
    actorUserId: number,
  ) {
    const updatedData = {
      ...(updates.label !== undefined && { label: updates.label }),
      ...(updates.dataType !== undefined && { data_type: updates.dataType }),
      ...(updates.unit !== undefined && { unit: updates.unit }),
      ...(updates.options !== undefined && { options: updates.options }),
      ...(updates.uppercase !== undefined && { uppercase: updates.uppercase }),
      ...(updates.required !== undefined && { required: updates.required }),
      ...(updates.inDescription !== undefined && {
        in_description: updates.inDescription,
      }),
      ...(updates.generalEditable !== undefined && {
        general_editable: updates.generalEditable,
      }),
      ...(updates.position !== undefined && { position: updates.position }),
      ...(updates.active !== undefined && { active: updates.active }),
    };

    const updated = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.field_definition
        .where({ id: fieldId })
        .first();
      if (!existing) {
        throw new NotFoundException('Field was not found');
      }

      await tx.orm.public.field_definition
        .where({ id: fieldId })
        .update(updatedData);

      const updated = await tx.orm.public.field_definition
        .where({ id: fieldId })
        .first();
      if (!updated) {
        throw new NotFoundException('Field was not found');
      }

      const audit = LogRecordSchema.parse({
        entity: 'field_definition',
        entityId: fieldId,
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

  async delete(fieldId: bigint, actorUserId: number) {
    return db.transaction(async (tx) => {
      const existing = await tx.orm.public.field_definition
        .where({ id: fieldId })
        .first();
      if (!existing) {
        throw new NotFoundException('Field was not found');
      }

      await tx.orm.public.field_definition.where({ id: fieldId }).delete();

      const audit = LogRecordSchema.parse({
        entity: 'field_definition',
        entityId: fieldId,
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

      return { id: fieldId.toString(), deleted: true };
    });
  }

  private toAuditData<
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

  private toResponse<T extends { id: bigint; type_id: bigint }>(field: T) {
    return {
      ...field,
      id: field.id.toString(),
      type_id: field.type_id.toString(),
    };
  }
}
