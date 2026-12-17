import { Injectable, NotFoundException } from '@nestjs/common';
import {db} from '../prisma/db.js'
import { CreateFieldDefinitionInput, UpdateFieldDefinitionInput } from './field.schema.js';

@Injectable()
export class FieldService {
    async create(field: CreateFieldDefinitionInput){
        const created = await db.orm.public.field_definition.create({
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
            active: field.active
        })
        return this.toResponse(created);
    }

    async findAll(typeId: bigint){
        const fields = await db.orm.public.field_definition.where({type_id: typeId}).all()
        return fields.map((field) => this.toResponse(field))
    }

    async update(fieldId: bigint, updates: UpdateFieldDefinitionInput){
        const fieldExists = await db.orm.public.field_definition.where({id: fieldId}).first()
        if(!fieldExists){
            throw new NotFoundException('Field was not found')
        }

        const updatedData = {
            ...(updates.label !== undefined && {label: updates.label}),
            ...(updates.dataType !== undefined && {data_type: updates.dataType}),
            ...(updates.unit !== undefined && {unit: updates.unit}),
            ...(updates.options !== undefined && {options: updates.options}),
            ...(updates.uppercase !== undefined && {uppercase: updates.uppercase}),
            ...(updates.required !== undefined && {required: updates.required}),
            ...(updates.inDescription !== undefined && {in_description: updates.inDescription}),
            ...(updates.generalEditable !== undefined && {general_editable: updates.generalEditable}),
            ...(updates.position !== undefined && {position: updates.position}),
            ...(updates.active !== undefined && {active: updates.active}),
        }

        await db.orm.public.field_definition.where({id: fieldId}).update(updatedData)
        const updated = await db.orm.public.field_definition.where({id: fieldId}).first()
        if (!updated) {
            throw new NotFoundException('Field was not found')
        }

        return this.toResponse(updated)
    }

    async delete(fieldId: bigint){
        const fieldExists = await db.orm.public.field_definition.where({id: fieldId}).first()
        if(!fieldExists){
            throw new NotFoundException('Field was not found')
        }
        await db.orm.public.field_definition.where({id: fieldId}).delete()
        return 'Field was deleted successfully'

    }

    private toResponse<T extends { id: bigint; type_id: bigint }>(field: T) {
        return {
            ...field,
            id: field.id.toString(),
            type_id: field.type_id.toString(),
        }
    }
}
