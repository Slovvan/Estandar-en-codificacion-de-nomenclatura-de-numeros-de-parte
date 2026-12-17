import { Test, TestingModule } from '@nestjs/testing';
import { TypeService } from './type.service.js';

const {
  createLog,
  createType,
  deleteType,
  transaction,
  updateType,
  whereDevice,
  whereFields,
  whereType,
} = vi.hoisted(() => ({
  createLog: vi.fn(),
  createType: vi.fn(),
  deleteType: vi.fn(),
  transaction: vi.fn(),
  updateType: vi.fn(),
  whereDevice: vi.fn(),
  whereFields: vi.fn(),
  whereType: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    transaction,
    orm: {
      public: {
        Device_type: { create: createType, where: whereType },
        Device: { where: whereDevice },
        field_definition: { where: whereFields },
        log: { create: createLog },
      },
    },
  },
}));

describe('TypeService', () => {
  let service: TypeService;

  beforeEach(async () => {
    vi.clearAllMocks();
    transaction.mockImplementation((callback) =>
      callback({
        orm: {
          public: {
            Device_type: { create: createType, where: whereType },
            Device: { where: whereDevice },
            field_definition: { where: whereFields },
            log: { create: createLog },
          },
        },
      }),
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [TypeService],
    }).compile();

    service = module.get<TypeService>(TypeService);
  });

  it('creates a type and writes a JSON-safe audit record', async () => {
    createType.mockResolvedValue({
      id: 12n,
      name: 'Pump',
      prefix: 'P',
      separator: '-',
      schema_version: 2n,
      active: false,
    });

    const result = await service.create(
      {
        name: 'Pump',
        prefix: 'P',
        separator: '-',
        schemaVersion: 2n,
        active: false,
      },
      7,
    );

    expect(result.id).toBe('12');
    expect(result.schema_version).toBe('2');
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'Device_type',
        entity_id: 12n,
        action: 'CREATE',
        new_data: expect.objectContaining({
          id: '12',
          schema_version: '2',
        }),
      }),
    );
    expect(() => JSON.stringify(createLog.mock.calls[0][0].new_data)).not.toThrow();
  });

  it('writes old and new snapshots when updating a type', async () => {
    const existing = {
      id: 12n,
      name: 'Pump',
      prefix: 'P',
      separator: '-',
      schema_version: 2n,
      active: false,
    };
    const updated = { ...existing, name: 'Motor' };
    const first = vi.fn().mockResolvedValueOnce(existing).mockResolvedValueOnce(updated);
    whereType.mockReturnValue({ first, update: updateType });

    await service.update(12n, { name: 'Motor' }, 7);

    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'Device_type',
        entity_id: 12n,
        action: 'UPDATE',
        old_data: expect.objectContaining({ name: 'Pump', schema_version: '2' }),
        new_data: expect.objectContaining({ name: 'Motor', schema_version: '2' }),
      }),
    );
  });

  it('logs the type and each child field before deleting the type transactionally', async () => {
    const type = {
      id: 12n,
      name: 'Pump',
      prefix: null,
      separator: '-',
      schema_version: 2n,
      active: false,
    };
    const field = {
      id: 31n,
      type_id: 12n,
      label: 'Voltage',
      data_type: 'number',
      unit: 'V',
      options: null,
      uppercase: false,
      required: true,
      in_description: true,
      general_editable: false,
      position: 0,
      active: true,
    };
    whereType.mockReturnValue({
      first: vi.fn().mockResolvedValue(type),
      delete: deleteType,
    });
    whereDevice.mockReturnValue({ first: vi.fn().mockResolvedValue(null) });
    whereFields.mockReturnValue({ all: vi.fn().mockResolvedValue([field]) });

    const result = await service.delete(12n, 7);

    expect(result).toEqual({ id: '12', deleted: true });
    expect(createLog).toHaveBeenCalledTimes(2);
    expect(createLog).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        entity: 'Device_type',
        entity_id: 12n,
        action: 'DELETE',
      }),
    );
    expect(createLog).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        entity: 'field_definition',
        entity_id: 31n,
        action: 'DELETE',
        old_data: expect.objectContaining({
          id: '31',
          type_id: '12',
        }),
      }),
    );
    expect(deleteType).toHaveBeenCalledOnce();
  });
});
