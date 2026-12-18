import ExcelJS from 'exceljs';
import { ImportService } from './import.service.js';

const { createDevice, createLog, transaction } = vi.hoisted(() => ({
  createDevice: vi.fn(),
  createLog: vi.fn(),
  transaction: vi.fn(),
}));

vi.mock('../prisma/db.js', () => ({
  db: {
    transaction,
  },
}));

const headers = [
  'MTL',
  'PART NUMBER',
  'DESCRIPTION',
  'CTD',
  'UNIT',
  'MANUFACTURER',
  'VENDOR',
  ' MXN / UNIT ',
  ' DOLLAR / UNIT ',
  ' TOTAL USD ',
  'STOCK',
  'COMMENTS',
  'RELEASED DATE',
];

async function workbookUpload(
  rows: (string | number | Date | object | null)[][],
) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Devices');
  worksheet.addRow(headers);
  rows.forEach((row) => worksheet.addRow(row));
  return {
    originalname: 'sample-devices.xlsx',
    buffer: Buffer.from(await workbook.xlsx.writeBuffer()),
  };
}

describe('ImportService', () => {
  let service: ImportService;

  beforeEach(() => {
    vi.clearAllMocks();
    createDevice.mockResolvedValue({
      id: 30n,
      type_id: null,
      updated_at: new Date('2026-07-09T00:00:00.000Z'),
    });
    transaction.mockImplementation((callback) =>
      callback({
        orm: {
          public: {
            Device: { create: createDevice },
            log: { create: createLog },
          },
        },
      }),
    );
    service = new ImportService();
  });

  it('imports device rows, keeps cached formula values only, and audits each record', async () => {
    const file = await workbookUpload([
      [
        10,
        'PN-10',
        'Crimp terminal',
        4,
        'EA',
        'FYP',
        'Supplier',
        { formula: '10/2' },
        null,
        null,
        null,
        null,
        '2026-07-09',
      ],
      [20, null, null, null, null, null, null, null, null, null, null, null, null],
    ]);

    const result = await service.importDevices(file, 7);

    expect(result).toEqual({
      importedDevices: 1,
      fileName: 'sample-devices.xlsx',
    });
    expect(createDevice).toHaveBeenCalledWith(
      expect.objectContaining({
        mtl: 10,
        part_num: 'PN-10',
        type_id: null,
        field_values: {},
        description: 'Crimp terminal',
        original_description: 'Crimp terminal',
        quantity: '4',
        mxn_per_unit: null,
        released_date: '2026-07-09',
        updated_by: 7,
      }),
    );
    expect(createLog).toHaveBeenCalledTimes(1);
  });

  it('rejects duplicate MTL values before writing devices', async () => {
    const file = await workbookUpload([
      [10, 'PN-10', 'First', 1, 'EA', null, null, null, null, null, null, null, null],
      [10, 'PN-11', 'Second', 1, 'EA', null, null, null, null, null, null, null, null],
    ]);

    await expect(service.importDevices(file, 7)).rejects.toThrow(
      'MTL 10 appears more than once',
    );
    expect(transaction).not.toHaveBeenCalled();
  });
});
