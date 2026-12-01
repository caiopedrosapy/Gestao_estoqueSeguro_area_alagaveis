import { applyDecorators, createParamDecorator, SetMetadata } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Request } from 'express';

export const ROTA_PUBLICA = 'rota-publica';
export const FUNCIONARIO_PERMITIDO = 'funcionario-permitido';

export type Sessao = { proprietarioId: number };
export type RequestComSessao = Request & { sessao?: Sessao };

export const RotaPublica = () => SetMetadata(ROTA_PUBLICA, true);

export const FuncionarioPermitido = () => SetMetadata(FUNCIONARIO_PERMITIDO, true);

export const SomenteProprietario = () =>
  ApiForbiddenResponse({ description: 'Operação reservada ao proprietário.' });

export const ApiComSessao = () => applyDecorators(
  ApiBearerAuth(),
  ApiUnauthorizedResponse({ description: 'Token de acesso ausente ou inválido.' }),
);

export const ProprietarioAtual = createParamDecorator((_data: unknown, context: ExecutionContext): number => {
  const request = context.switchToHttp().getRequest<RequestComSessao>();
  return request.sessao!.proprietarioId;
});
