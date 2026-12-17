import { Test, TestingModule } from '@nestjs/testing';
import { CreateLogSchema } from './log.schema.js';
import { LogService } from './log.service.js';

const { createLog } = vi.hoisted(() => ({
  createLog: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    orm: {
      public: {
        log: {
          create: createLog,
        },
      },
    },
  },
}));

describe('LogService', () => {
  let service: LogService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [LogService],
    }).compile();

    service = module.get<LogService>(LogService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('serializes BigInt IDs in a created log response', async () => {
    createLog.mockResolvedValue({
      id: 55n,
      user_id: 7,
      entity: 'Device',
      entity_id: 12n,
      action: 'UPDATE',
      old_data: null,
      new_data: null,
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });

    const result = await service.create(
      CreateLogSchema.parse({
        entity: 'Device',
        entityId: '12',
        action: 'UPDATE',
      }),
      7,
    );

    expect(result.id).toBe('55');
    expect(result.entity_id).toBe('12');
    expect(() => JSON.stringify(result)).not.toThrow();
  });
});
