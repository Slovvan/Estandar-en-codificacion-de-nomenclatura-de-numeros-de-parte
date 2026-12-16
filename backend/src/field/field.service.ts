import { Injectable } from '@nestjs/common';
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
        return created;
    }

    /* async update(id: bigint, updates: UpdateFieldDefinitionInput, userId: number){
        const updated = await db.orm.public.field_definition.update({
            ...(updates.typeId) !==
        })
    } */
}
