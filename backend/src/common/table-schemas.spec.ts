import { CreateDeviceSchema, UpdateDeviceSchema } from '../devices/devices.schema.js';
import { CreateFieldDefinitionSchema } from '../field/field.schema.js';
import {
  CreateDeviceFileSchema,
  DeviceFileRecordSchema,
} from '../files/files.schema.js';
import { CreateLogSchema, LogRecordSchema } from '../log/log.schema.js';
import { CreateTypeSchema, UpdateTypeSchema } from '../type/type.schema.js';
import { CreateUserSchema } from '../users/users.schema.js';
import { LoginSchema, RegisterSchema } from '../auth/auth.schemas.js';

describe('table request schemas', () => {
  it('parses BigInt IDs from JSON strings and rejects empty updates', () => {
    const device = CreateDeviceSchema.parse({
      typeId: '9007199254740993',
      description: 'Pump',
      originalDescription: 'Cooling pump',
    });

    expect(device.typeId).toBe(9007199254740993n);
    expect(device.fieldValues).toEqual({});
    expect(() => UpdateDeviceSchema.parse({})).toThrow();
    expect(() => UpdateTypeSchema.parse({})).toThrow();
    expect(() =>
      CreateDeviceSchema.parse({
        description: 'Pump',
        originalDescription: 'Cooling pump',
        quantity: '1.2345',
      }),
    ).toThrow();
    expect(() =>
      CreateDeviceSchema.parse({
        typeId: '0',
        description: 'Pump',
        originalDescription: 'Cooling pump',
      }),
    ).toThrow();
  });

  it('uses the database user field names and does not accept generated timestamps', () => {
    const user = CreateUserSchema.parse({
      name: 'Ada',
      email: 'ada@example.com',
      password: 'secure-password',
    });

    expect(user).toMatchObject({ role: 'user', active: false });
    expect(() =>
      CreateUserSchema.parse({
        name: 'Ada',
        email: 'invalid-email',
        password: 'secure-password',
        rol: 'admin',
        createdAt: '2026-01-01',
      }),
    ).toThrow();
  });

  it('keeps public registration and login inputs to their required fields', () => {
    expect(
      RegisterSchema.parse({
        name: 'Ada',
        email: 'ADA@example.com',
        password: 'secure-password',
      }),
    ).toMatchObject({ email: 'ada@example.com' });
    expect(
      LoginSchema.parse({
        email: 'ada@example.com',
        password: 'secure-password',
      }),
    ).toEqual({ email: 'ada@example.com', password: 'secure-password' });
    expect(() =>
      RegisterSchema.parse({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'secure-password',
        role: 'admin',
        active: true,
      }),
    ).toThrow();
  });

  it('validates field definitions and device type version values', () => {
    const deviceType = CreateTypeSchema.parse({
      name: 'Pump',
      separator: '-',
      schemaVersion: '2',
    });
    const field = CreateFieldDefinitionSchema.parse({
      typeId: '3',
      label: 'Voltage',
      dataType: 'number',
      uppercase: false,
      required: true,
      inDescription: true,
      generalEditable: false,
      position: 0,
      active: true,
    });

    expect(deviceType.schemaVersion).toBe(2n);
    expect(field.typeId).toBe(3n);
    expect(field.options).toBeUndefined();
  });

  it('keeps file storage metadata server-side and requires an actor for persisted logs', () => {
    expect(() => CreateDeviceFileSchema.parse({
      deviceId: '5',
      storagePath: '../../outside',
    })).toThrow();

    expect(() =>
      DeviceFileRecordSchema.parse({
        deviceId: 5n,
        fileName: 'spec.pdf',
        storagePath: 'uploads/spec.pdf',
        sizeBytes: 20n,
        uploadedBy: 7,
      }),
    ).not.toThrow();

    expect(() =>
      CreateLogSchema.parse({
        entity: 'User',
        entityId: '7',
        action: 'UPDATE',
      }),
    ).toThrow();

    expect(() =>
      LogRecordSchema.parse({
        entity: 'Device',
        entityId: 5n,
        action: 'UPDATE',
        userId: 7,
      }),
    ).not.toThrow();
  });
});
