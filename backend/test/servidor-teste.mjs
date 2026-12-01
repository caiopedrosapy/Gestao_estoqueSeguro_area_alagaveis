import 'reflect-metadata';
import 'dotenv/config';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { DataSource } from 'typeorm';

export async function iniciarServidor() {
  const teste = process.env.TEST_DATABASE_URL;
  assert.ok(teste, 'Defina TEST_DATABASE_URL para um banco exclusivo de testes.');
  if (process.env.DATABASE_URL) {
    const normalizar = (url) => {
      const conexao = new URL(url);
      const host = conexao.hostname === 'localhost' || conexao.hostname === '[::1]' ? '127.0.0.1' : conexao.hostname;
      return [host, conexao.port || '5432', decodeURIComponent(conexao.pathname)];
    };
    assert.notDeepEqual(normalizar(teste), normalizar(process.env.DATABASE_URL), 'Use bancos distintos para desenvolvimento e testes.');
  }
  process.env.DATABASE_URL = teste;
  process.env.JWT_SECRET = randomBytes(32).toString('hex');
  process.env.CORS_ORIGINS = 'http://localhost:5173';

  const { AppModule } = await import('../dist/app.module.js');
  const { configurarHttp } = await import('../dist/common/http.js');
  const { Usuario } = await import('../dist/auth/usuario.entity.js');
  const { senhaHash } = await import('../dist/auth/senha.js');

  const app = await NestFactory.create(AppModule, { logger: false });
  const fechar = () => app.close();
  const db = app.get(DataSource);
  try {
    await db.runMigrations();
    configurarHttp(app);
    await app.listen(0, '127.0.0.1');
  } catch (error) {
    await fechar();
    throw error;
  }
  const base = await app.getUrl();

  async function criarConta(papel = 'PROPRIETARIO', proprietarioId = null) {
    const email = randomUUID() + '@example.test';
    const senha = randomBytes(18).toString('hex');
    const conta = await db.getRepository(Usuario).save({ email, senhaHash: await senhaHash(senha), papel, proprietarioId });
    return { id: conta.id, email, senha };
  }

  async function login({ email, senha }) {
    const response = await fetch(base + '/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha }),
    });
    const result = await response.json();
    assert.equal(response.status, 200, JSON.stringify(result));
    return result;
  }

  return { base, db, criarConta, login, fechar };
}
