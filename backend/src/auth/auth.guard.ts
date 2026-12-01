import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ROTA_PUBLICA, FUNCIONARIO_PERMITIDO } from './acesso.js';
import type { RequestComSessao } from './acesso.js';
import { Papel, Usuario } from './usuario.entity.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const rota = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(ROTA_PUBLICA, rota)) return true;

    const request = context.switchToHttp().getRequest<RequestComSessao>();
    const token = /^Bearer (\S+)$/i.exec(request.headers.authorization ?? '')?.[1];
    const id = await this.verificar(token);
    const usuario = await this.usuarios.findOne({ where: { id }, relations: { proprietario: true } });
    if (!usuario) throw new UnauthorizedException('Sessão inválida.');

    if (usuario.papel === Papel.PROPRIETARIO) {
      request.sessao = { proprietarioId: usuario.id };
      return true;
    }

    if (usuario.papel !== Papel.FUNCIONARIO || usuario.proprietario?.papel !== Papel.PROPRIETARIO) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    if (!this.reflector.getAllAndOverride<boolean>(FUNCIONARIO_PERMITIDO, rota)) {
      throw new ForbiddenException('Operação reservada ao proprietário.');
    }

    request.sessao = { proprietarioId: usuario.proprietario.id };
    return true;
  }

  private async verificar(token: string | undefined): Promise<number> {
    if (token) {
      try {
        const claims = await this.jwt.verifyAsync<{ sub?: string }>(token);
        const id = Number(claims.sub);
        if (Number.isInteger(id) && id > 0 && id <= 2147483647) return id;
      } catch {
        throw new UnauthorizedException('Token de acesso inválido ou expirado.');
      }
    }

    throw new UnauthorizedException('Token de acesso ausente ou inválido.');
  }
}
