import { ApiComSessao, FuncionarioPermitido, ProprietarioAtual } from '../auth/acesso.js';
import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiConflito, ApiEntradaInvalida, ApiRecursoInexistente } from '../common/api-erros.js';
import { MovimentacaoResponseDto } from './dto/movimentacao-response.dto.js';
import { IdPipe } from '../common/id.pipe.js';
import { MovimentacoesService } from './movimentacoes.service.js';
import { CreateMovimentacaoDto } from './dto/create-movimentacao.dto.js';
import { QueryMovimentacaoDto } from './dto/query-movimentacao.dto.js';

@ApiTags('Movimentações')
@ApiEntradaInvalida()
@ApiComSessao()
@Controller('movimentacoes')
export class MovimentacoesController {
  constructor(private readonly service: MovimentacoesService) {}

  @Post()
  @FuncionarioPermitido()
  @ApiCreatedResponse({ type: MovimentacaoResponseDto })
  @ApiRecursoInexistente('Produto não encontrado.')
  @ApiConflito('Saldo insuficiente ou quantidade acima do limite.')
  create(@ProprietarioAtual() proprietarioId: number, @Body() dto: CreateMovimentacaoDto) {
    return this.service.create(proprietarioId, dto);
  }

  @Get()
  @FuncionarioPermitido()
  @ApiOkResponse({ type: [MovimentacaoResponseDto] })
  findAll(@ProprietarioAtual() proprietarioId: number, @Query() query: QueryMovimentacaoDto) {
    return this.service.findAll(proprietarioId, query);
  }

  @Get(':id')
  @FuncionarioPermitido()
  @ApiOkResponse({ type: MovimentacaoResponseDto })
  @ApiRecursoInexistente('Movimentação não encontrada.')
  findOne(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number) {
    return this.service.findOne(proprietarioId, id);
  }
}