import { Test, TestingModule } from '@nestjs/testing';
import { FieldService } from './field.service.js';

const { createField } = vi.hoisted(() => ({
  createField: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    orm: {
      public: {
        field_definition: {
          create: createField,
        },
      },
    },
  },
}));

describe('FieldService', () => {
  let service: FieldService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [FieldService],
    }).compile();

    service = module.get<FieldService>(FieldService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('serializes BigInt IDs in a created field response', async () => {
    createField.mockResolvedValue({
      id: 21n,
      type_id: 3n,
      label: 'Voltage',
      data_type: 'number',
      unit: null,
      options: null,
      uppercase: false,
      required: true,
      in_description: true,
      general_editable: false,
      position: 0,
      active: true,
    });

    const result = await service.create({
      typeId: 3n,
      label: 'Voltage',
      dataType: 'number',
      uppercase: false,
      required: true,
      inDescription: true,
      generalEditable: false,
      position: 0,
      active: true,
    });

    expect(result.id).toBe('21');
    expect(result.type_id).toBe('3');
    expect(() => JSON.stringify(result)).not.toThrow();
  });
});
