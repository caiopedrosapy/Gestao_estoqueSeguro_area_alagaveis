import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags, ApiTooManyRequestsResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { ApiEntradaInvalida } from '../common/api-erros.js';
import { RotaPublica } from './acesso.js';
import { LoginDto, LoginRespostaDto } from './auth.dto.js';
import { AuthService } from './auth.service.js';

@ApiTags('Autenticação')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @HttpCode(200)
  @RotaPublica()
  @UseGuards(ThrottlerGuard)
  @ApiOkResponse({ type: LoginRespostaDto })
  @ApiEntradaInvalida()
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha inválidos.' })
  @ApiTooManyRequestsResponse({ description: 'Limite de cinco tentativas de login por minuto e por IP. Tente novamente após o prazo do cabeçalho Retry-After.' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
}
