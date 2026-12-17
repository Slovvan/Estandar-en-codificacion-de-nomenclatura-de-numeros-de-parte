import { Injectable, NotFoundException } from '@nestjs/common';
import {db} from '../prisma/db.js';
import {LogRecordSchema, type CreateLogInput } from './log.schema.js'


@Injectable()
export class LogService {
    async create(log: CreateLogInput, userId: number){
        const record = LogRecordSchema.parse({
        ...log,
        userId: userId,
        }) 

        const created = await db.orm.public.log.create({
            user_id: record.userId,
            entity: record.entity,
            entity_id: record.entityId,
            action: record.action,
            old_data: record.oldData,
            new_data: record.newData,
        })
        return this.toResponse(created);
    }

    async findAll(){
        const entries = await db.orm.public.log.all()
        return entries.map((entry) => this.toResponse(entry))
    }

    async findOne(logId: bigint){
        const entry = await db.orm.public.log.where({id: logId}).first()
        return entry ? this.toResponse(entry) : null
    }

    async findAllByUser(userId : number){
        const userExists = await db.orm.public.User.where({id: userId}).first()
        if(!userExists){
            throw new NotFoundException('User does not exist')
        }
        const entries = await db.orm.public.log.where({user_id: userId}).all()
        return entries.map((entry) => this.toResponse(entry))
    }

    private toResponse<T extends { id: bigint; entity_id: bigint }>(entry: T) {
        return {
            ...entry,
            id: entry.id.toString(),
            entity_id: entry.entity_id.toString(),
        }
    }

}
