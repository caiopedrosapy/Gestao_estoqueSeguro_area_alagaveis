import { AuthModule } from './auth/auth.module.js';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { HealthController } from './health.controller.js';
import { AppService } from './app.service.js';
import { ProdutosModule } from './produtos/produtos.module.js';
import { EstoquesModule } from './estoques/estoques.module.js';
import { MovimentacoesModule } from './movimentacoes/movimentacoes.module.js';
import { AlertasModule } from './alertas/alertas.module.js';
import { databaseOptions } from './database/options.js';

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseOptions),
    AuthModule,
    EstoquesModule,
    ProdutosModule,
    MovimentacoesModule,
    AlertasModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
