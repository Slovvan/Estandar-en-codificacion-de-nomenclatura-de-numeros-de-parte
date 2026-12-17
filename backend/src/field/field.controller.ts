import { Body, Controller, Delete, Get, Param, Patch, Post} from '@nestjs/common';
import {CurrentUser, type AuthenticatedUser,} from '../auth/auth.decorators.js';
import { PositiveBigIntStringSchema } from '../common/schema-primitives.js';
import { FieldService } from './field.service.js';
import { CreateFieldDefinitionSchema, UpdateFieldDefinitionSchema, type CreateFieldDefinitionInput, type UpdateFieldDefinitionInput } from './field.schema.js';

@Controller('field')
export class FieldController {
    constructor(private readonly fieldService: FieldService){}

    @Get('type/:typeId')
    findAll(@Param('typeId', {schema: PositiveBigIntStringSchema}) typeId: bigint){
        return this.fieldService.findAll(typeId)
    }

    @Post()
    create(@Body({schema: CreateFieldDefinitionSchema}) body: CreateFieldDefinitionInput,
           @CurrentUser() user: AuthenticatedUser,){
        return this.fieldService.create(body, user.id)
    }
    @Patch(':id')
    update(@Param('id', { schema: PositiveBigIntStringSchema}) id: bigint,
           @Body({schema: UpdateFieldDefinitionSchema}) body: UpdateFieldDefinitionInput,
           @CurrentUser() user: AuthenticatedUser,){
            return this.fieldService.update(id, body, user.id)
    }

    @Delete(':id')
    delete(
        @Param('id', {schema: PositiveBigIntStringSchema}) id: bigint,
        @CurrentUser() user: AuthenticatedUser,
    ){
        return this.fieldService.delete(id, user.id)
    }


}
