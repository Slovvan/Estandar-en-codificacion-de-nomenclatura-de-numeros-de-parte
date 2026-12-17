import { Test, TestingModule } from '@nestjs/testing';
import { TypeService } from './type.service.js';

const { createType } = vi.hoisted(() => ({
  createType: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    orm: {
      public: {
        Device_type: {
          create: createType,
        },
      },
    },
  },
}));

describe('TypeService', () => {
  let service: TypeService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [TypeService],
    }).compile();

    service = module.get<TypeService>(TypeService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('serializes BigInt fields in the created type response', async () => {
    createType.mockResolvedValue({
      id: 12n,
      name: 'Pump',
      prefix: 'P',
      separator: '-',
      schema_version: 2n,
      active: false,
    });

    const result = await service.create({
      name: 'Pump',
      prefix: 'P',
      separator: '-',
      schemaVersion: 2n,
      active: false,
    });

    expect(result.id).toBe('12');
    expect(result.schema_version).toBe('2');
    expect(() => JSON.stringify(result)).not.toThrow();
  });
});
