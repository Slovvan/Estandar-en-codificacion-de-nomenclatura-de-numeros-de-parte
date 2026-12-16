import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DevicesModule } from './devices/devices.module.js';
import { UsersModule } from './users/users.module.js';
import { TypeModule } from './type/type.module.js';
import { LogService } from './log/log.service.js';
import { LogController } from './log/log.controller.js';
import { LogModule } from './log/log.module.js';
import { ExportModule } from './export/export.module.js';
import { ImportService } from './import/import.service.js';
import { ImportController } from './import/import.controller.js';
import { ImportModule } from './import/import.module.js';
import { TypeController } from './type/type.controller.js';
import { FilesController } from './files/files.controller.js';
import { FilesModule } from './files/files.module.js';
import { FieldService } from './field/field.service.js';
import { FieldModule } from './field/field.module.js';

@Module({
  imports: [DevicesModule, UsersModule, TypeModule, LogModule, ExportModule, ImportModule, FilesModule, FieldModule],
  controllers: [AppController, LogController, ImportController, TypeController, FilesController],
  providers: [AppService, LogService, ImportService, FieldService],
})
export class AppModule {}
