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
        return created;
    }

    async findAll(){
        return db.orm.public.log.all()
    }

    async findOne(logId: bigint){
        return db.orm.public.log.where({id: logId}).first()
    }

    async findAllByUser(userId : number){
        const userExists = await db.orm.public.User.where({id: userId}).first()
        if(!userExists){
            throw new NotFoundException('User does not exist')
        }
        return db.orm.public.log.where({user_id: userId}).all()
    }

}
