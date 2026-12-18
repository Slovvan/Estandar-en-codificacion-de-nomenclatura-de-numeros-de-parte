import {
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurrentUser, type AuthenticatedUser } from '../auth/auth.decorators.js';
import { ImportService, type WorkbookUpload } from './import.service.js';

@Controller('import')
export class ImportController {
  constructor(private readonly importService: ImportService) {}

  @Post('devices')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  importDevices(
    @UploadedFile() file: WorkbookUpload | undefined,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.importService.importDevices(file, user.id);
  }
}
