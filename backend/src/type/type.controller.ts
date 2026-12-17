import {Body, Controller, Delete, Get, Param, Patch, Post} from '@nestjs/common';
import { CurrentUser, type AuthenticatedUser } from '../auth/auth.decorators.js';
import { CreateTypeSchema, UpdateTypeSchema,
        type CreateTypeInput, type UpdateTypeInput} from './type.schema.js';
import { TypeService } from './type.service.js';

import { PositiveBigIntStringSchema } from '../common/schema-primitives.js';

@Controller('type')
export class TypeController {
    constructor(private readonly typeService: TypeService){}

        @Get()
        findAll(){
            return this.typeService.findAll()
        }

        @Get(':id')
        findOne(@Param('id', { schema: PositiveBigIntStringSchema }) id: bigint){
            return this.typeService.findOne(id)
        }

        @Post()
        create(
            @Body({schema: CreateTypeSchema}) body: CreateTypeInput,
            @CurrentUser() user: AuthenticatedUser,
        ){
            return this.typeService.create(body, user.id)
        }

        @Patch(':id')
        update(
            @Param('id', { schema: PositiveBigIntStringSchema}) id: bigint,
            @Body({schema: UpdateTypeSchema}) body: UpdateTypeInput,
            @CurrentUser() user: AuthenticatedUser,
        ){
                return this.typeService.update(id, body, user.id)
        }

        @Delete(':id')
        delete(
            @Param('id', {schema: PositiveBigIntStringSchema}) id: bigint,
            @CurrentUser() user: AuthenticatedUser,
        ){
            return this.typeService.delete(id, user.id)
        }
}
