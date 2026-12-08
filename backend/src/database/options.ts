import 'dotenv/config';
import { join } from 'node:path';
import type { DataSourceOptions } from 'typeorm';

import { Estoque } from '../estoques/entities/estoque.entity.js';
import { Produto } from '../produtos/entities/produto.entity.js';
import { Movimentacao } from '../movimentacoes/entities/movimentacao.entity.js';
import { Alerta } from '../alertas/entities/alerta.entity.js';
import { Categoria } from '../categorias/entities/categoria.entity.js';
import { Usuario } from '../auth/usuario.entity.js';

if (!process.env.DATABASE_URL) {
  throw new Error('Defina DATABASE_URL no arquivo backend/.env');
}

export const databaseOptions: DataSourceOptions = {
  type: 'postgres',
  uuidExtension: 'pgcrypto',
  url: process.env.DATABASE_URL,
  entities: [Estoque, Produto, Categoria, Movimentacao, Alerta, Usuario],
  migrations: [join(import.meta.dirname, '../migracoes/*{.js,.ts}')],
  synchronize: false,
  migrationsRun: false,
};
