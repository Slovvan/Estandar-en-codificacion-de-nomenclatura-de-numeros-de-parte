import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import {
  CurrentUser,
  Roles,
  type AuthenticatedUser,
} from '../auth/auth.decorators.js';
import { PositiveBigIntStringSchema } from '../common/schema-primitives.js';
import {
  CreateDeviceSchema,
  UpdateDeviceSchema,
  type CreateDeviceInput,
  type UpdateDeviceInput,
} from './devices.schema.js';
import { DevicesService } from './devices.service.js';

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  findAll() {
    return this.devicesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: PositiveBigIntStringSchema }) id: bigint) {
    return this.devicesService.findOne(id);
  }

  @Post()
  create(
    @Body({ schema: CreateDeviceSchema }) body: CreateDeviceInput,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.devicesService.create(body, user.id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: PositiveBigIntStringSchema }) id: bigint,
    @Body({ schema: UpdateDeviceSchema }) body: UpdateDeviceInput,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.devicesService.update(id, body, user.id);
  }

  @Delete(':id')
  @Roles('admin')
  delete(
    @Param('id', { schema: PositiveBigIntStringSchema }) id: bigint,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.devicesService.delete(id, user.id);
  }
}
