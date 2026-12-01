import type { Repository } from 'typeorm';
import { Estoque } from '../estoques/entities/estoque.entity.js';
import type { Produto } from '../produtos/entities/produto.entity.js';

export function bloquearProdutoDoProprietario(repo: Repository<Produto>, id: number, proprietarioId: number) {
  return repo.createQueryBuilder('produto')
    .innerJoin(Estoque, 'local', 'local.id = produto.estoqueId')
    .where('produto.id = :id AND local.proprietarioId = :proprietarioId', { id, proprietarioId })
    .setLock('pessimistic_write', undefined, ['produto'])
    .getOne();
}
