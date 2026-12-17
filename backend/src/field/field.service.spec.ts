import { Test, TestingModule } from '@nestjs/testing';
import { FieldService } from './field.service.js';

const { createField, createLog, deleteField, transaction, updateField, whereField } =
  vi.hoisted(() => ({
    createField: vi.fn(),
    createLog: vi.fn(),
    deleteField: vi.fn(),
    transaction: vi.fn(),
    updateField: vi.fn(),
    whereField: vi.fn(),
  }));

vi.mock('../prisma/db.js', () => ({
  db: {
    transaction,
    orm: {
      public: {
        field_definition: { create: createField, where: whereField },
        log: { create: createLog },
      },
    },
  },
}));

describe('FieldService', () => {
  let service: FieldService;

  beforeEach(async () => {
    vi.clearAllMocks();
    transaction.mockImplementation((callback) =>
      callback({
        orm: {
          public: {
            field_definition: { create: createField, where: whereField },
            log: { create: createLog },
          },
        },
      }),
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [FieldService],
    }).compile();

    service = module.get<FieldService>(FieldService);
  });

  const fieldInput = {
    typeId: 3n,
    label: 'Voltage',
    dataType: 'number',
    unit: 'V',
    options: null,
    uppercase: false,
    required: true,
    inDescription: true,
    generalEditable: false,
    position: 0,
    active: true,
  };

  const fieldRow = {
    id: 21n,
    type_id: 3n,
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

  it('creates a field with a valid audit record', async () => {
    createField.mockResolvedValue(fieldRow);

    const result = await service.create(fieldInput, 7);

    expect(result.id).toBe('21');
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'field_definition',
        entity_id: 21n,
        action: 'CREATE',
        new_data: expect.objectContaining({ id: '21', type_id: '3' }),
      }),
    );
  });

  it('writes old and new snapshots when updating a field', async () => {
    const updated = { ...fieldRow, label: 'Current' };
    const first = vi.fn().mockResolvedValueOnce(fieldRow).mockResolvedValueOnce(updated);
    whereField.mockReturnValue({ first, update: updateField });

    await service.update(21n, { label: 'Current' }, 7);

    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'field_definition',
        entity_id: 21n,
        action: 'UPDATE',
        old_data: expect.objectContaining({ label: 'Voltage' }),
        new_data: expect.objectContaining({ label: 'Current' }),
      }),
    );
  });

  it('logs the field before deleting it and records the actor', async () => {
    whereField.mockReturnValue({
      first: vi.fn().mockResolvedValue(fieldRow),
      delete: deleteField,
    });

    const result = await service.delete(21n, 7);

    expect(result).toEqual({ id: '21', deleted: true });
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'field_definition',
        entity_id: 21n,
        action: 'DELETE',
        old_data: expect.objectContaining({ id: '21', label: 'Voltage' }),
      }),
    );
  });
});
