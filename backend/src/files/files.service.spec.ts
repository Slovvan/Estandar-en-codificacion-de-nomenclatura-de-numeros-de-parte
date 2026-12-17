import { Test, TestingModule } from '@nestjs/testing';
import { CreateDeviceFileSchema } from './files.schema.js';
import { FilesService } from './files.service.js';

const { createFile } = vi.hoisted(() => ({
  createFile: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    orm: {
      public: {
        Device_file: {
          create: createFile,
        },
      },
    },
  },
}));

describe('FilesService', () => {
  let service: FilesService;

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [FilesService],
    }).compile();

    service = module.get<FilesService>(FilesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('serializes BigInt fields in a created file response', async () => {
    createFile.mockResolvedValue({
      id: 34n,
      device_id: 12n,
      file_name: 'spec.pdf',
      storage_path: 'uploads/spec.pdf',
      size_bytes: 4096n,
      uploaded_by: 7,
    });

    const result = await service.create(
      CreateDeviceFileSchema.parse({
        fileName: 'spec.pdf',
        storagePath: 'uploads/spec.pdf',
        sizeBytes: '4096',
      }),
      12n,
      7,
    );

    expect(result.id).toBe('34');
    expect(result.device_id).toBe('12');
    expect(result.size_bytes).toBe('4096');
    expect(() => JSON.stringify(result)).not.toThrow();
  });
});
