import { Body, Controller, Get, Param, Patch, Post, Req, UnauthorizedException} from '@nestjs/common';
import type { Request } from 'express';
import { DevicesService } from './devices.service.js';
import { CreateDeviceSchema, UpdateDeviceSchema,
        type CreateDeviceInput,
        type UpdateDeviceInput, } from './devices.schema.js';
import { PositiveBigIntStringSchema } from '../common/schema-primitives.js';

type AuthenticatedRequest = Request & {
    //add authentication later
  user?: {
    id?: unknown;
  };
};

@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  findAll() {
    return this.devicesService.findAll();
  }

  @Post()
  create(
    @Body({ schema: CreateDeviceSchema }) body: CreateDeviceInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.devicesService.create(body, this.getActorUserId(request));
  }

  @Patch(':id')
  update(
    @Param('id', { schema: PositiveBigIntStringSchema }) id: bigint,
    @Body({ schema: UpdateDeviceSchema }) body: UpdateDeviceInput,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.devicesService.update(
      id,
      body,
      this.getActorUserId(request),
    );
  }

  private getActorUserId(request: AuthenticatedRequest): number {
    const userId = request.user?.id;
    if (
      typeof userId !== 'number' ||
      !Number.isInteger(userId) ||
      userId < 1 ||
      userId > 2_147_483_647
    ) {
      throw new UnauthorizedException('An authenticated user is required');
    }

    return userId;
  }
}