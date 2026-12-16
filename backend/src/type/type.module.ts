import { Module } from '@nestjs/common';
import { TypeController } from './type.controller.js';
import { TypeService } from './type.service.js';

@Module({
  controllers: [TypeController],
  providers: [TypeService],
  exports: [TypeService]
})
export class TypeModule {}
