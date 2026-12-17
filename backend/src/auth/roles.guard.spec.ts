import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedUser } from './auth.decorators.js';
import { RolesGuard } from './roles.guard.js';

describe('RolesGuard', () => {
  it('allows the required role and rejects other authenticated roles', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(['admin']),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const makeContext = (user: AuthenticatedUser): ExecutionContext =>
      ({
        getHandler: vi.fn(),
        getClass: vi.fn(),
        switchToHttp: () => ({
          getRequest: () => ({ user }),
        }),
      }) as unknown as ExecutionContext;

    expect(guard.canActivate(makeContext({ id: 1, role: 'admin' }))).toBe(true);
    expect(() =>
      guard.canActivate(makeContext({ id: 2, role: 'user' })),
    ).toThrow(ForbiddenException);
  });

  it('allows authenticated endpoints without a role restriction', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: { id: 1, role: 'user' } }),
      }),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(true);
  });
});

