import { Test, TestingModule } from '@nestjs/testing';
import { FieldController } from './field.controller.js';
import { FieldService } from './field.service.js';

describe('FieldController', () => {
  let controller: FieldController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FieldController],
      providers: [
            {
              provide: FieldService,
              useValue: {
                findAll: vi.fn(),
                findOne: vi.fn(),
                create: vi.fn(),
                update: vi.fn(),
                delete: vi.fn(),
              },
            },
          ],
      }).compile();
    controller = module.get<FieldController>(FieldController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
