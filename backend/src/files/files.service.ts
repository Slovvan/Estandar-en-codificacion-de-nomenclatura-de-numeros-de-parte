import { Injectable, NotFoundException } from '@nestjs/common';
import {db} from '../prisma/db.js'
import { DeviceFileRecordSchema, type CreateDeviceFileInput } from './files.schema.js';

@Injectable()
export class FilesService {
    async create(file: CreateDeviceFileInput, deviceId: number){
        const record = DeviceFileRecordSchema.parse({
            ...file,
            deviceId: deviceId,
        })

        const created = await db.orm.public.Device_file.create({
            device_id: record.deviceId,
            file_name: record.fileName,
            storage_path: record.storagePath,
            size_bytes: record.sizeBytes,
            uploaded_by: record.uploadedBy,
        })
        return created;
    }

    async findAll(){
        return db.orm.public.Device_file.all()
    }

    async findOne(fileId: bigint){
        return db.orm.public.Device_file.where({id: fileId}).first()
    }

    async findByDevice(deviceId: bigint){
        const deviceExists = await db.orm.public.Device.where({id: deviceId}).first() 
        if(!deviceExists){
            throw new NotFoundException('Device was not found')
        }
        return db.orm.public.Device_file.where({device_id: deviceId}).first()
    }

    async delete(fileId: bigint){
         return db.orm.public.Device_file.where({id: fileId}).delete()
    }
}
