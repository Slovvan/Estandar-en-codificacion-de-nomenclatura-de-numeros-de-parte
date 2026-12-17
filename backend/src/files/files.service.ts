import { Injectable, NotFoundException } from '@nestjs/common';
import {db} from '../prisma/db.js'
import { DeviceFileRecordSchema, type CreateDeviceFileInput, type UpdateFileInput } from './files.schema.js';

@Injectable()
export class FilesService {
    async create(file: CreateDeviceFileInput, deviceId: bigint, uploaderId: number){
        const record = DeviceFileRecordSchema.parse({
            ...file,
            deviceId: deviceId,
            uploadedBy: uploaderId,
        })

        const created = await db.orm.public.Device_file.create({
            device_id: record.deviceId,
            file_name: record.fileName,
            storage_path: record.storagePath,
            size_bytes: record.sizeBytes,
            uploaded_by: record.uploadedBy,
        })
        return this.toResponse(created);
    }

    async findAll(){
        const files = await db.orm.public.Device_file.all()
        return files.map((file) => this.toResponse(file))
    }

    async findOne(fileId: bigint){
        const file = await db.orm.public.Device_file.where({id: fileId}).first()
        return file ? this.toResponse(file) : null
    }

    async findByDevice(deviceId: bigint){
        const deviceExists = await db.orm.public.Device.where({id: deviceId}).first() 
        if(!deviceExists){
            throw new NotFoundException('Device was not found')
        }
        const files = await db.orm.public.Device_file.where({device_id: deviceId}).all()
        return files.map((file) => this.toResponse(file))
    }

    async updateFile(updates:UpdateFileInput, fileId: bigint){
        const fileExists = await db.orm.public.Device_file.where({id: fileId}).first()
        if(!fileExists){
            throw new NotFoundException('File was not found')
        }

        const updatedData = {
            ...(updates.fileName !== undefined && {file_name: updates.fileName}),
            ...(updates.storagePath !== undefined && {storage_path: updates.storagePath}),
            ...(updates.sizeBytes !== undefined && {size_bytes: updates.sizeBytes}),
        }

        const updated = await db.orm.public.Device_file.where({id: fileId}).update(updatedData)
        if (!updated) {
            throw new NotFoundException('File was not found')
        }
        return this.toResponse(updated)
    }

    async delete(fileId: bigint){
         const existing = await db.orm.public.Device_file.where({id: fileId}).first()
         if (!existing) {
            throw new NotFoundException('File was not found')
         }
         await db.orm.public.Device_file.where({id: fileId}).delete()
         return { id: fileId.toString(), deleted: true }
    }

    private toResponse<T extends { id: bigint; device_id: bigint; size_bytes: bigint }>(file: T) {
        return {
            ...file,
            id: file.id.toString(),
            device_id: file.device_id.toString(),
            size_bytes: file.size_bytes.toString(),
        }
    }
}
