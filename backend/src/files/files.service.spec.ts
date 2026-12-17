import { Test, TestingModule } from '@nestjs/testing';
import { CreateDeviceFileSchema } from './files.schema.js';
import { FilesService } from './files.service.js';

const {
  createFile,
  createLog,
  deleteFile,
  transaction,
  updateFile,
  whereFile,
} = vi.hoisted(() => ({
  createFile: vi.fn(),
  createLog: vi.fn(),
  deleteFile: vi.fn(),
  transaction: vi.fn(),
  updateFile: vi.fn(),
  whereFile: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    transaction,
    orm: {
      public: {
        Device_file: { create: createFile, where: whereFile },
        log: { create: createLog },
      },
    },
  },
}));

describe('FilesService', () => {
  let service: FilesService;

  beforeEach(async () => {
    vi.clearAllMocks();
    transaction.mockImplementation((callback) =>
      callback({
        orm: {
          public: {
            Device_file: { create: createFile, where: whereFile },
            log: { create: createLog },
          },
        },
      }),
    );
    const module: TestingModule = await Test.createTestingModule({
      providers: [FilesService],
    }).compile();

    service = module.get<FilesService>(FilesService);
  });

  const fileRow = {
    id: 34n,
    device_id: 12n,
    file_name: 'spec.pdf',
    storage_path: 'uploads/spec.pdf',
    size_bytes: 4096n,
    uploaded_by: 7,
  };

  it('creates a file with JSON-safe BigInt fields in its audit snapshot', async () => {
    createFile.mockResolvedValue(fileRow);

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
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'Device_file',
        entity_id: 34n,
        action: 'CREATE',
        new_data: expect.objectContaining({
          id: '34',
          device_id: '12',
          size_bytes: '4096',
        }),
      }),
    );
    expect(() => JSON.stringify(createLog.mock.calls[0][0].new_data)).not.toThrow();
  });

  it('writes old and new snapshots when updating a file', async () => {
    const updated = { ...fileRow, file_name: 'new-spec.pdf' };
    const first = vi.fn().mockResolvedValueOnce(fileRow).mockResolvedValueOnce(updated);
    whereFile.mockReturnValue({ first, update: updateFile });

    await service.updateFile({ fileName: 'new-spec.pdf' }, 34n, 7);

    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'Device_file',
        entity_id: 34n,
        action: 'UPDATE',
        old_data: expect.objectContaining({ file_name: 'spec.pdf' }),
        new_data: expect.objectContaining({ file_name: 'new-spec.pdf' }),
      }),
    );
  });

  it('logs the file snapshot and actor when deleting a file', async () => {
    whereFile.mockReturnValue({
      first: vi.fn().mockResolvedValue(fileRow),
      delete: deleteFile,
    });

    const result = await service.delete(34n, 7);

    expect(result).toEqual({ id: '34', deleted: true });
    expect(createLog).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: 7,
        entity: 'Device_file',
        entity_id: 34n,
        action: 'DELETE',
        old_data: expect.objectContaining({
          id: '34',
          size_bytes: '4096',
        }),
      }),
    );
  });
});
