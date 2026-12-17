import {Body, Controller, Delete, Get, Param, Patch, Post} from '@nestjs/common';
import {
  CreateUserSchema,
  UpdateUserActiveSchema,
  UpdateUserSchema,
  UserIdParamSchema,
  type CreateUserInput,
  type UpdateUserActiveInput,
  type UpdateUserInput,
} from './users.schema.js';
import { UsersService } from './users.service.js';
import { Roles } from '../auth/auth.decorators.js';

@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  create(@Body({ schema: CreateUserSchema }) body: CreateUserInput) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  update(
    @Param('id', { schema: UserIdParamSchema }) id: number,
    @Body({ schema: UpdateUserSchema }) body: UpdateUserInput,
  ) {
    return this.usersService.update(id, body);
  }

  @Patch(':id/active')
  updateActive(
    @Param('id', { schema: UserIdParamSchema }) id: number,
    @Body({ schema: UpdateUserActiveSchema }) body: UpdateUserActiveInput,
  ) {
    return this.usersService.updateActive(id, body.active);
  }

  @Delete(':id')
  remove(@Param('id', { schema: UserIdParamSchema }) id: number) {
    return this.usersService.delete(id);
  }
}
