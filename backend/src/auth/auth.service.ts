import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './usuario.entity.js';
import type { LoginDto, LoginRespostaDto } from './auth.dto.js';
import { senhaValida } from './senha.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    private readonly jwt: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<LoginRespostaDto> {
    const usuario = await this.usuarios.createQueryBuilder('usuario')
      .addSelect('usuario.senhaHash')
      .where('usuario.email = :email', { email: dto.email.toLowerCase() })
      .getOne();

    const valida = await senhaValida(dto.senha, usuario?.senhaHash);
    if (!usuario || !valida) {
      throw new UnauthorizedException('E-mail ou senha inválidos.');
    }

    return { accessToken: await this.jwt.signAsync({}, { subject: String(usuario.id) }), papel: usuario.papel };
  }
}
