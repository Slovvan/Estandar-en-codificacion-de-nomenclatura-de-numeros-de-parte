import { Module } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { StandardSchemaPipe } from './common/standard-schema.pipe.js';
import { DevicesModule } from './devices/devices.module.js';
import { ExportModule } from './export/export.module.js';
import { FieldModule } from './field/field.module.js';
import { FilesModule } from './files/files.module.js';
import { ImportController } from './import/import.controller.js';
import { ImportService } from './import/import.service.js';
import { LogModule } from './log/log.module.js';
import { TypeModule } from './type/type.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    AuthModule,
    DevicesModule,
    ExportModule,
    FieldModule,
    FilesModule,
    LogModule,
    TypeModule,
    UsersModule,
  ],
  controllers: [AppController, ImportController],
  providers: [
    AppService,
    ImportService,
    { provide: APP_PIPE, useClass: StandardSchemaPipe },
  ],
})
export class AppModule {}
