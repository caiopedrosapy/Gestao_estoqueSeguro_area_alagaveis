import { ApiComSessao, FuncionarioPermitido, SomenteProprietario, ProprietarioAtual } from '../auth/acesso.js';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiConflito, ApiEntradaInvalida, ApiRecursoInexistente } from '../common/api-erros.js';
import { IdPipe } from '../common/id.pipe.js';
import { PaginacaoDto } from '../common/paginacao.dto.js';
import { CreateEstoqueDto } from './dto/create-estoque.dto.js';
import { EstoquePaginaDto } from './dto/estoque-pagina.dto.js';
import { EstoqueResponseDto } from './dto/estoque-response.dto.js';
import { UpdateEstoqueDto } from './dto/update-estoque.dto.js';
import { EstoquesService } from './estoques.service.js';

@ApiTags('Estoques')
@ApiEntradaInvalida()
@ApiComSessao()
@Controller('estoques')
export class EstoquesController {
  constructor(private readonly service: EstoquesService) {}

  @Post()
  @SomenteProprietario()
  @ApiCreatedResponse({ type: EstoqueResponseDto })
  create(@ProprietarioAtual() proprietarioId: number, @Body() dto: CreateEstoqueDto) {
    return this.service.create(proprietarioId, dto);
  }

  @Get()
  @FuncionarioPermitido()
  @ApiOkResponse({ type: EstoquePaginaDto })
  findAll(@ProprietarioAtual() proprietarioId: number, @Query() query: PaginacaoDto) {
    return this.service.findAll(proprietarioId, query);
  }

  @Get(':id')
  @FuncionarioPermitido()
  @ApiOkResponse({ type: EstoqueResponseDto })
  @ApiRecursoInexistente('Estoque não encontrado.')
  findOne(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number) {
    return this.service.findOne(proprietarioId, id);
  }

  @Patch(':id')
  @SomenteProprietario()
  @ApiOkResponse({ type: EstoqueResponseDto })
  @ApiRecursoInexistente('Estoque não encontrado.')
  update(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number, @Body() dto: UpdateEstoqueDto) {
    return this.service.update(proprietarioId, id, dto);
  }

  @Delete(':id')
  @SomenteProprietario()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'Estoque removido.' })
  @ApiRecursoInexistente('Estoque não encontrado.')
  @ApiConflito('Estoque possui produtos ou alertas vinculados.')
  async remove(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number): Promise<void> {
    await this.service.remove(proprietarioId, id);
  }
}
