import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { RotaPublica } from './auth/acesso.js';

@ApiTags('Operação')
@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  @Get()
  @RotaPublica()
  @ApiOkResponse({
    description: 'API e banco de dados disponíveis.',
    schema: {
      type: 'object',
      required: ['status'],
      properties: { status: { type: 'string', enum: ['ok'] } },
    },
  })
  @ApiServiceUnavailableResponse({ description: 'Banco de dados indisponível.' })
  async consultar() {
    try {
      await this.db.query('SELECT 1');
      return { status: 'ok' };
    } catch (error) {
      throw new ServiceUnavailableException('Banco de dados indisponível.', { cause: error });
    }
  }
}
