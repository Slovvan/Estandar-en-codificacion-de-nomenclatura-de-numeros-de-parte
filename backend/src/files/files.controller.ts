import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { CurrentUser, type AuthenticatedUser } from '../auth/auth.decorators.js';
import { PositiveBigIntStringSchema } from '../common/schema-primitives.js';
import {
  CreateDeviceFileSchema,
  UpdateFileSchema,
  type CreateDeviceFileInput,
  type UpdateFileInput,
} from './files.schema.js';
import { FilesService } from './files.service.js';

@Controller('files')
export class FilesController {
  constructor(private readonly filesService: FilesService) {}

  @Get()
  findAll() {
    return this.filesService.findAll();
  }

  @Get('device/:deviceId')
  findByDevice(
    @Param('deviceId', { schema: PositiveBigIntStringSchema })
    deviceId: bigint,
  ) {
    return this.filesService.findByDevice(deviceId);
  }

  @Post('device/:deviceId')
  create(
    @Param('deviceId', { schema: PositiveBigIntStringSchema })
    deviceId: bigint,
    @Body({ schema: CreateDeviceFileSchema }) body: CreateDeviceFileInput,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.filesService.create(body, deviceId, user.id);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: PositiveBigIntStringSchema }) id: bigint,
    @Body({ schema: UpdateFileSchema }) body: UpdateFileInput,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return this.filesService.updateFile(body, id, user.id);
  }

  @Delete(':id')
  delete(@Param('id', { schema: PositiveBigIntStringSchema }) id: bigint,
         @CurrentUser() user: AuthenticatedUser) {
    return this.filesService.delete(id, user.id);
  }
}
