import { ApiComSessao, FuncionarioPermitido, SomenteProprietario, ProprietarioAtual } from '../auth/acesso.js';
import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiNoContentResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { ApiConflito, ApiEntradaInvalida, ApiRecursoInexistente } from '../common/api-erros.js';
import { IdPipe } from '../common/id.pipe.js';
import { CreateProdutoDto } from './dto/create-produto.dto.js';
import { ProdutoPaginaDto } from './dto/produto-pagina.dto.js';
import { ProdutoResponseDto } from './dto/produto-response.dto.js';
import { QueryProdutoDto } from './dto/query-produto.dto.js';
import { UpdateProdutoDto } from './dto/update-produto.dto.js';
import { ProdutosService } from './produtos.service.js';

@ApiTags('Produtos')
@ApiEntradaInvalida()
@ApiComSessao()
@Controller('produtos')
export class ProdutosController {
  constructor(private readonly service: ProdutosService) {}

  @Post()
  @SomenteProprietario()
  @ApiCreatedResponse({ type: ProdutoResponseDto })
  @ApiRecursoInexistente('Estoque não encontrado.')
  @ApiConflito('A operação conflita com vínculos do produto.')
  create(@ProprietarioAtual() proprietarioId: number, @Body() dto: CreateProdutoDto) {
    return this.service.create(proprietarioId, dto);
  }

  @Get()
  @FuncionarioPermitido()
  @ApiOkResponse({ type: ProdutoPaginaDto })
  findAll(@ProprietarioAtual() proprietarioId: number, @Query() query: QueryProdutoDto) {
    return this.service.findAll(proprietarioId, query);
  }

  @Get(':id')
  @FuncionarioPermitido()
  @ApiOkResponse({ type: ProdutoResponseDto })
  @ApiRecursoInexistente('Produto não encontrado.')
  findOne(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number) {
    return this.service.findOne(proprietarioId, id);
  }

  @Patch(':id')
  @SomenteProprietario()
  @ApiOkResponse({ type: ProdutoResponseDto })
  @ApiRecursoInexistente('Produto ou estoque não encontrado.')
  @ApiConflito('Produto com movimentação não pode trocar de local.')
  update(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number, @Body() dto: UpdateProdutoDto) {
    return this.service.update(proprietarioId, id, dto);
  }

  @Delete(':id')
  @SomenteProprietario()
  @HttpCode(204)
  @ApiNoContentResponse({ description: 'Produto removido.' })
  @ApiRecursoInexistente('Produto não encontrado.')
  @ApiConflito('Produto possui saldo ou histórico de movimentações.')
  async remove(@ProprietarioAtual() proprietarioId: number, @Param('id', IdPipe) id: number): Promise<void> {
    await this.service.remove(proprietarioId, id);
  }
}
