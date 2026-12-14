import { randomUUID } from 'node:crypto';
import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { Request } from 'express';
import { CONFIG, type Config } from './config';

@Injectable()
export class AdminAuth {
  private readonly hash: Promise<string>;

  constructor(@Inject(CONFIG) private readonly config: Config, private readonly jwt: JwtService) {
    this.hash = bcrypt.hash(config.ADMIN_PASSWORD ?? randomUUID(), 12);
  }

  async login(email: string, password: string) {
    const passwordMatches = await bcrypt.compare(password, await this.hash);
    if (!passwordMatches || email !== this.config.ADMIN_EMAIL) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }
    return { token: await this.jwt.signAsync({ sub: email, role: 'admin' }) };
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, @Inject(CONFIG) private readonly config: Config) {}

  async canActivate(context: ExecutionContext) {
    const { authorization } = context.switchToHttp().getRequest<Request>().headers;
    try {
      if (!authorization?.startsWith('Bearer ')) throw new Error();
      const claims = await this.jwt.verifyAsync<{ sub: string; role: string }>(authorization.slice(7));
      if (claims.role !== 'admin' || claims.sub !== this.config.ADMIN_EMAIL) throw new Error();
      return true;
    } catch {
      throw new UnauthorizedException('Inicia sesión como administrador.');
    }
  }
}
