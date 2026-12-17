import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { LoginInput, RegisterInput } from './auth.schemas.js';
import { UsersService } from '../users/users.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) {}

  async register(input: RegisterInput) {
    return this.usersService.register(input);
  }

  async login(input: LoginInput) {
    const user = await this.usersService.authenticate(
      input.email,
      input.password,
    );
    const accessToken = await this.jwtService.signAsync({
      sub: user.id.toString(),
    });

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 900,
      user,
    };
  }
}
