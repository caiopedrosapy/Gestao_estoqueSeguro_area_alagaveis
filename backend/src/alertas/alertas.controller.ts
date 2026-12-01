import { ApiComSessao, FuncionarioPermitido, SomenteProprietario, ProprietarioAtual } from '../auth/acesso.js';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Delete,
  Patch,
  Query,
} from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiConflito, ApiEntradaInvalida, ApiRecursoInexistente } from '../common/api-erros.js';
import { AlertaResponseDto } from './dto/alerta-response.dto.js';
import { ProdutosEmRiscoResponseDto } from './dto/produtos-em-risco-response.dto.js';
import { IdPipe } from '../common/id.pipe.js';
import { AlertasService } from './alertas.service.js';
import { CreateAlertaDto } from './dto/create-alerta.dto.js';
import { UpdateAlertaDto } from './dto/update-alerta.dto.js';
import { QueryAlertaDto } from './dto/query-alerta.dto.js';

@ApiTags('Alertas')
@ApiEntradaInvalida()
@ApiComSessao()
@Controller('alertas')
export class AlertasController {
  constructor(private readonly service: AlertasService) {}

  @Post()
  @SomenteProprietario()
  @ApiCreatedResponse({ type: AlertaResponseDto })
  @ApiRecursoInexistente('Estoque não encontrado.')
  @ApiConflito('A operação conflita com vínculos do alerta.')
  create(@ProprietarioAtual() proprietarioId: number, @Body() dto: CreateAlertaDto) {
    return this.service.create(proprietarioId, dto);
  }

  @Get()
  @FuncionarioPermitido()
  @ApiOkResponse({ type: [AlertaResponseDto] })
  findAll(@ProprietarioAtual() proprietarioId: number, @Query() query: QueryAlertaDto) {
    return this.service.findAll(proprietarioId, query);
  }

  @Get(':id/produtos-em-risco')
  @FuncionarioPermitido()
  @ApiOkResponse({ type: ProdutosEmRiscoResponseDto })
  @ApiRecursoInexistente('Alerta não encontrado.')
  produtosEmRisco(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number) {
    return this.service.produtosEmRisco(proprietarioId, id);
  }

  @Get(':id')
  @FuncionarioPermitido()
  @ApiOkResponse({ type: AlertaResponseDto })
  @ApiRecursoInexistente('Alerta não encontrado.')
  findOne(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number) {
    return this.service.findOne(proprietarioId, id);
  }

  @Patch(':id')
  @SomenteProprietario()
  @ApiOkResponse({ type: AlertaResponseDto })
  @ApiRecursoInexistente('Alerta ou estoque não encontrado.')
  @ApiConflito('A operação conflita com vínculos do alerta.')
  update(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number, @Body() dto: UpdateAlertaDto) {
    return this.service.update(proprietarioId, id, dto);
  }

  @Delete(':id')
  @SomenteProprietario()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'Alerta removido.' })
  @ApiRecursoInexistente('Alerta não encontrado.')
  async remove(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number) {
    await this.service.remove(proprietarioId, id);
  }
}
