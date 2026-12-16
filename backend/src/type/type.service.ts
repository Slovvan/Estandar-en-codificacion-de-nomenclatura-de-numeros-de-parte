import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { db } from '../prisma/db.js';
import type { CreateTypeInput, UpdateTypeInput } from './type.schema.js';

@Injectable()
export class TypeService {
    async create(type: CreateTypeInput){
        const typeObj = await db.orm.public.Device_type.create({
            name: type.name,
            prefix: type.prefix,
            separator: type.separator,
            schema_version: type.schemaVersion,
            active: type.active,
        })
        return typeObj
    }

    async findAll(){
        return db.orm.public.Device_type.all()
    }

    async findOne(typeId: bigint){
        const typeExists = db.orm.public.Device_type.where({id: typeId}).first()
        if (!typeExists){
            throw new NotFoundException('type was not found')
        }
        return typeExists
    }

    async update(typeId: bigint, updates: UpdateTypeInput){
        const typeExists = db.orm.public.Device_type.where({id: typeId}).first()
        if (!typeExists){
            throw new NotFoundException('type was not found')
        }
        const updatedType = {
            ...(updates.name !== undefined && {name: updates.name}),

            ...(updates.prefix) ! == undefined && {prefix: updates.prefix},
            ...(updates.separator) ! == undefined && {separator: updates.separator},
            ...(updates.schemaVersion) ! == undefined && {schemaversion: updates.schemaVersion},
            ...(updates.active) ! == undefined && {active: updates.active}
        }

        return db.orm.public.Device_type.where({id: typeId}).update(updatedType)
    }

    async delete(typeId: bigint){
        const typeExists = db.orm.public.Device_type.where({id: typeId}).first()
        if (!typeExists){
            throw new NotFoundException('type was not found')
        }
        const [hasDevices] = await Promise.all([
            db.orm.public.Device.where({ type_id: typeId }).first(),
        ]);

        if(hasDevices){
            throw new ConflictException('Type has related devices') 
        }

        await db.orm.public.field_definition.where({ type_id: typeId }).deleteAll()
        await db.orm.public.Device_type.where({id: typeId}).delete()

        return true
    }
}
