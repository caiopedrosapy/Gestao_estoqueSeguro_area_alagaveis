import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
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
  @ApiOkResponse({ type: LoginRespostaDto })
  @ApiEntradaInvalida()
  @ApiUnauthorizedResponse({ description: 'E-mail ou senha inválidos.' })
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }
}
