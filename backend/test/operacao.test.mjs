import test from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor } from './servidor-teste.mjs';

test('saúde da API e proteção do login', async (t) => {
  const { base, db, fechar, criarConta, login } = await iniciarServidor();
  t.after(fechar);

  await t.test('GET /health é público e confirma a conexão com o banco', async () => {
    const resposta = await fetch(base + '/health');
    assert.equal(resposta.status, 200);
    assert.deepEqual(await resposta.json(), { status: 'ok' });
  });

  await t.test('GET /health devolve 503 quando o banco está indisponível', async (caso) => {
    caso.mock.method(db, 'query', () => { throw new Error('Detalhe privado da conexão.'); });
    const resposta = await fetch(base + '/health');
    assert.equal(resposta.status, 503);
    const dados = await resposta.json();
    assert.equal(dados.statusCode, 503);
    assert.doesNotMatch(JSON.stringify(dados), /Detalhe privado|stack/);
  });

  await t.test('bloqueia a sexta tentativa de login no mesmo minuto com 429', async () => {
    const conta = await criarConta();
    const sessao = await login(conta);
    for (let i = 0; i < 5; i++) {
      const resposta = await fetch(base + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: conta.email, senha: 'credenciais incorretas' }),
      });
      assert.equal(resposta.status, i === 4 ? 429 : 401);
      if (i === 4) assert.ok(Number(resposta.headers.get('retry-after')) > 0);
      await resposta.json();
    }
    const resposta = await fetch(base + '/estoques', {
      headers: { Authorization: 'Bearer ' + sessao.accessToken },
    });
    assert.equal(resposta.status, 200);
  });
});
