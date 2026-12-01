import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { databaseError } from '../common/database-error.js';
import type { PaginacaoDto } from '../common/paginacao.dto.js';
import { Estoque } from './entities/estoque.entity.js';
import { CreateEstoqueDto } from './dto/create-estoque.dto.js';
import { UpdateEstoqueDto } from './dto/update-estoque.dto.js';
import { EstoqueResponseDto } from './dto/estoque-response.dto.js';
import type { EstoquePaginaDto } from './dto/estoque-pagina.dto.js';

@Injectable()
export class EstoquesService {
  constructor(
    @InjectRepository(Estoque)
    private readonly repo: Repository<Estoque>,
  ) {}

  async create(proprietarioId: number, dto: CreateEstoqueDto) {
    const estoque = await this.repo.save(
      this.repo.create({
        nome: dto.nome,
        localizacao: dto.localizacao,
        alturaCm: dto.alturaCm,
        seguro: dto.seguro ?? false,
        proprietarioId,
      }),
    );
    return EstoqueResponseDto.from(estoque);
  }

  async findAll(proprietarioId: number, { pagina, tamanho }: PaginacaoDto): Promise<EstoquePaginaDto> {
    const [rows, total] = await this.repo.findAndCount({
      where: { proprietarioId },
      order: { id: 'ASC' },
      skip: (pagina - 1) * tamanho,
      take: tamanho,
    });
    return { itens: rows.map((estoque) => EstoqueResponseDto.from(estoque)), total, pagina, tamanho };
  }

  async findOne(proprietarioId: number, id: number) {
    const estoque = await this.repo.findOneBy({ id, proprietarioId });
    if (!estoque) throw new NotFoundException('Estoque não encontrado.');
    return EstoqueResponseDto.from(estoque);
  }

  async update(proprietarioId: number, id: number, dto: UpdateEstoqueDto) {
    await this.findOne(proprietarioId, id);
    if (Object.keys(dto).length > 0) {
      await this.repo.update({ id, proprietarioId }, dto);
    }
    return this.findOne(proprietarioId, id);
  }

  async remove(proprietarioId: number, id: number): Promise<void> {
    try {
      const resultado = await this.repo.delete({ id, proprietarioId });
      if (!resultado.affected) throw new NotFoundException('Estoque não encontrado.');
    } catch (error) {
      databaseError(error);
    }
  }
}
