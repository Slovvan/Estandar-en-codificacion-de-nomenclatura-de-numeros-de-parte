import { Controller, Get, Param } from '@nestjs/common';
import { Roles } from '../auth/auth.decorators.js';
import { PositiveBigIntStringSchema } from '../common/schema-primitives.js';
import { UserIdParamSchema } from '../users/users.schema.js';
import { LogService } from './log.service.js';

@Roles('admin')
@Controller('logs')
export class LogController {
  constructor(private readonly logService: LogService) {}

  @Get()
  findAll() {
    return this.logService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', { schema: PositiveBigIntStringSchema }) id: bigint) {
    return this.logService.findOne(id);
  }

  @Get('user/:userId')
  findAllByUser(
    @Param('userId', { schema: UserIdParamSchema }) userId: number,
  ) {
    return this.logService.findAllByUser(userId);
  }
}
