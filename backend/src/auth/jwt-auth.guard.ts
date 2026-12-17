import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { z } from 'zod';
import { db } from '../prisma/db.js';
import {
  IS_PUBLIC_KEY,
  type AuthenticatedUser,
} from './auth.decorators.js';

const TokenPayloadSchema = z.object({
  sub: z.string().regex(/^[1-9]\d*$/),
});

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(
      IS_PUBLIC_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match =
      typeof authorization === 'string'
        ? /^Bearer\s+(\S+)$/i.exec(authorization)
        : null;

    if (!match) {
      throw new UnauthorizedException('Bearer access token is required');
    }

    let payload: unknown;
    try {
      payload = await this.jwtService.verifyAsync(match[1]);
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    const parsedPayload = TokenPayloadSchema.safeParse(payload);
    if (!parsedPayload.success) {
      throw new UnauthorizedException('Invalid access token');
    }

    const userId = Number(parsedPayload.data.sub);
    if (!Number.isSafeInteger(userId)) {
      throw new UnauthorizedException('Invalid access token');
    }

    const user = await db.orm.public.User
      .select('id', 'role', 'active')
      .where({ id: userId })
      .first();

    if (!user || !user.active) {
      throw new UnauthorizedException('Account is inactive or unavailable');
    }

    request.user = { id: user.id, role: user.role };
    return true;
  }
}
