import { Test, TestingModule } from '@nestjs/testing';
import { CreateDeviceSchema } from './devices.schema.js';
import { DevicesService } from './devices.service.js';

const { createDevice } = vi.hoisted(() => ({
  createDevice: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    orm: {
      public: {
        Device: {
          create: createDevice,
        },
      },
    },
  },
}));

describe('DevicesService', () => {
  let service: DevicesService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [DevicesService],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('accepts parsed BigInt IDs and serializes them in the created response', async () => {
    createDevice.mockResolvedValue({
      id: 21n,
      type_id: 3n,
      part_num: null,
      field_values: {},
      description: 'Pump',
      original_description: 'Cooling pump',
      updated_by: 1,
      updated_at: new Date('2026-01-01T00:00:00.000Z'),
    });

    const result = await service.create(
      CreateDeviceSchema.parse({
        typeId: '3',
        description: 'Pump',
        originalDescription: 'Cooling pump',
      }),
      1,
    );

    expect(result.id).toBe('21');
    expect(result.type_id).toBe('3');
    expect(() => JSON.stringify(result)).not.toThrow();
  });
});
