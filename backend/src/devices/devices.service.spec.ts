import { Test, TestingModule } from '@nestjs/testing';
import { CreateDeviceSchema } from './devices.schema.js';
import { DevicesService } from './devices.service.js';

const { createDevice, createLog, transaction, whereDevice } =
  vi.hoisted(() => ({
    createDevice: vi.fn(),
    createLog: vi.fn(),
    transaction: vi.fn(),
    whereDevice: vi.fn(),
  }));

vi.mock('../prisma/db.js', () => ({
  db: {
    transaction,
    orm: {
      public: {
        Device: {
          create: createDevice,
          where: whereDevice,
        },
        log: { create: createLog },
      },
    },
  },
}));

describe('DevicesService', () => {
  let service: DevicesService;

  beforeEach(async () => {
    vi.clearAllMocks();
    transaction.mockImplementation((callback) =>
      callback({
        orm: {
          public: {
            Device: {
              create: createDevice,
              where: whereDevice,
            },
            log: { create: createLog },
          },
        },
      }),
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [DevicesService],
    }).compile();

    service = module.get<DevicesService>(DevicesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('returns one serialized device by ID', async () => {
    whereDevice.mockReturnValue({
      first: vi.fn().mockResolvedValue({
        id: 21n,
        type_id: null,
        description: 'Pump',
      }),
    });

    await expect(service.findOne(21n)).resolves.toEqual({
      id: '21',
      type_id: null,
      description: 'Pump',
    });
  });

  it('returns not found when a requested device does not exist', async () => {
    whereDevice.mockReturnValue({
      first: vi.fn().mockResolvedValue(null),
    });

    await expect(service.findOne(21n)).rejects.toThrow('Device 21 was not found');
  });

  it('serializes BigInt IDs in responses and audit', async () => {
    createDevice.mockResolvedValue({
      id: 21n,
      mtl: 1,
      type_id: 3n,
      part_num: null,
      field_values: {},
      description: 'Pump',
      original_description: 'Cooling pump',
      quantity: '2.000',
      unit: 'EA',
      manufacturer: null,
      vendor: null,
      mxn_per_unit: null,
      usd_per_unit: null,
      total_usd: null,
      stock: null,
      comments: null,
      released_date: null,
      updated_by: 1,
      updated_at: new Date('2026-01-01T00:00:00.000Z'),
    });

    const result = await service.create(
      CreateDeviceSchema.parse({
        typeId: '3',
        mtl: 1,
        quantity: '2',
        unit: 'EA',
        description: 'Pump',
        originalDescription: 'Cooling pump',
      }),
      1,
    );

    expect(result.id).toBe('21');
    expect(result.type_id).toBe('3');
    expect(() => JSON.stringify(result)).not.toThrow();
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 1,
        entity: 'Device',
        entity_id: 21n,
        action: 'CREATE',
        new_data: expect.objectContaining({
          id: '21',
          type_id: '3',
        }),
      }),
    );
  });

  it('records old and new snapshots when updating a device', async () => {
    const existing = {
      id: 21n,
      mtl: 1,
      type_id: 3n,
      part_num: 'OLD-1',
      field_values: { voltage: 12 },
      description: 'Old description',
      original_description: 'Old original description',
      quantity: null,
      unit: null,
      manufacturer: null,
      vendor: null,
      mxn_per_unit: null,
      usd_per_unit: null,
      total_usd: null,
      stock: null,
      comments: null,
      released_date: null,
      updated_by: 1,
      updated_at: new Date('2026-01-01T00:00:00.000Z'),
    };
    const updated = {
      ...existing,
      description: 'New description',
      updated_by: 2,
    };
    const first = vi
      .fn()
      .mockResolvedValueOnce(existing)
      .mockResolvedValueOnce(updated);
    const update = vi.fn();
    whereDevice.mockReturnValue({ first, update });

    await service.update(21n, { description: 'New description' }, 2);

    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 2,
        entity_id: 21n,
        action: 'UPDATE',
        old_data: expect.objectContaining({ description: 'Old description' }),
        new_data: expect.objectContaining({ description: 'New description' }),
      }),
    );
  });

  it('records the deleted device snapshot and actor', async () => {
    const existing = {
      id: 21n,
      mtl: 1,
      type_id: 3n,
      part_num: 'BOM-1',
      field_values: { voltage: 12 },
      description: 'Device description',
      original_description: 'Original description',
      quantity: null,
      unit: null,
      manufacturer: null,
      vendor: null,
      mxn_per_unit: null,
      usd_per_unit: null,
      total_usd: null,
      stock: null,
      comments: null,
      released_date: null,
      updated_by: 1,
      updated_at: new Date('2026-01-01T00:00:00.000Z'),
    };
    const deleteDevice = vi.fn();
    whereDevice.mockReturnValue({
      first: vi.fn().mockResolvedValue(existing),
      delete: deleteDevice,
    });

    const result = await service.delete(21n, 9);

    expect(result).toEqual({ id: '21', deleted: true });
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 9,
        entity_id: 21n,
        action: 'DELETE',
        old_data: expect.objectContaining({
          description: 'Device description',
        }),
      }),
    );
  });
});
