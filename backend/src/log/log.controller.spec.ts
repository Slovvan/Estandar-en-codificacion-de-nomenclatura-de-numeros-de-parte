import { Test, TestingModule } from '@nestjs/testing';
import { LogController } from './log.controller.js';
import { LogService } from './log.service.js';

describe('LogController', () => {
  let controller: LogController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LogController],
       providers: [
              {
                provide: LogService,
                useValue: {
                  findAll: vi.fn(),
                  findOne: vi.fn(),
                  create: vi.fn(),
                },
              },
            ],
    }).compile();

    controller = module.get<LogController>(LogController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
