import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';

export const IS_PUBLIC_KEY = 'auth:isPublic';
export const ROLES_KEY = 'auth:roles';

export interface AuthenticatedUser {
  id: number;
  role: string;
}

interface AuthenticatedRequest {
  user: AuthenticatedUser;
}

export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext): AuthenticatedUser =>
    context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>()
      .user,
);
