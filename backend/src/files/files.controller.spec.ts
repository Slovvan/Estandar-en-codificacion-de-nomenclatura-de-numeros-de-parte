import { Test, TestingModule } from '@nestjs/testing';
import { FilesController } from './files.controller.js';
import { FilesService } from './files.service.js';

describe('FilesController', () => {
  let controller: FilesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FilesController],
      providers: [
              {
                provide: FilesService,
                useValue: {
                  findAll: vi.fn(),
                  findOne: vi.fn(),
                  create: vi.fn(),
                  update: vi.fn(),
                  delete: vi.fn()
                },
              },
            ],
    }).compile();

    controller = module.get<FilesController>(FilesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
