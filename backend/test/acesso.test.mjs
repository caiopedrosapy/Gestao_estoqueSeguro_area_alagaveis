import test from 'node:test';
import assert from 'node:assert/strict';
import { iniciarServidor } from './servidor-teste.mjs';

test('matriz de acesso por papel, método e comércio', async (t) => {
  const { base, db, criarConta, login, fechar } = await iniciarServidor();
  t.after(fechar);
  const dona = await criarConta();
  const funcionaria = await criarConta('FUNCIONARIO', dona.id);
  const outroDono = await criarConta();
  const [principal, funcionariaLogada, outro] = await Promise.all([login(dona), login(funcionaria), login(outroDono)]);

  async function chamar(metodo, rota, status, token, dados) {
    const opcoes = {
      method: metodo,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
    };
    if (dados !== undefined) opcoes.body = JSON.stringify(dados);
    const resposta = await fetch(base + rota, opcoes);
    const texto = await resposta.text();
    assert.equal(resposta.status, status, metodo + ' ' + rota + ': ' + texto);
    assert.equal(resposta.headers.get('x-content-type-options'), 'nosniff');
    if (status === 204) {
      assert.equal(texto, '');
      return undefined;
    }
    const json = JSON.parse(texto);
    assert.ok(!Object.hasOwn(json, 'stack'));
    return json;
  }

  const dono = principal.accessToken;
  const funcionario = funcionariaLogada.accessToken;
  const alheio = outro.accessToken;
  const estoque = { nome: 'Depósito', localizacao: 'Térreo', alturaCm: 0 };
  const local = await chamar('POST', '/estoques', 201, dono, estoque);
  const localAlheio = await chamar('POST', '/estoques', 201, alheio, estoque);
  const item = { nome: 'Arroz', categoria: 'Alimentos', estoqueId: local.id, prioritario: true };
  const produto = await chamar('POST', '/produtos', 201, dono, item);
  const mov = { produtoId: produto.id, tipo: 'ENTRADA', quantidade: 10 };
  const movimento = await chamar('POST', '/movimentacoes', 201, dono, mov);
  const dadosAlerta = { estoqueId: local.id, titulo: 'Risco de alagamento', descricao: 'Aviso do comerciante.', nivel: 'ALTO', ativo: true };
  const alerta = await chamar('POST', '/alertas', 201, dono, dadosAlerta);
  const estoqueRota = '/estoques/' + local.id;
  const produtoRota = '/produtos/' + produto.id;
  const alertaRota = '/alertas/' + alerta.id;
  const riscoRota = alertaRota + '/produtos-em-risco';

  await t.test('login dos dois papéis e rejeição de credenciais erradas', async () => {
    assert.equal(principal.papel, 'PROPRIETARIO');
    assert.equal(funcionariaLogada.papel, 'FUNCIONARIO');
    assert.deepEqual(Object.keys(principal).sort(), ['accessToken', 'papel']);
    await chamar('POST', '/auth/login', 400, undefined, { email: 'invalido', senha: 'curta' });
    await chamar('POST', '/auth/login', 401, undefined, { email: dona.email, senha: 'senha incorreta' });
    await chamar('GET', '/estoques', 401, 'token-invalido');
  });

  for (const [rota, registro, idAlheio] of [
    ['/estoques', local, localAlheio.id],
    ['/produtos', produto, localAlheio.id],
    ['/movimentacoes', movimento, produto.id],
    ['/alertas', alerta, localAlheio.id],
  ]) {
    await t.test('GET ' + rota + ' aplica o escopo na lista e no detalhe', async () => {
      const resultado = await chamar('GET', rota, 200, funcionario);
      assert.deepEqual((resultado.itens ?? resultado).map((r) => r.id), [registro.id]);
      const detalhe = rota + '/' + registro.id;
      assert.equal((await chamar('GET', detalhe, 200, funcionario)).id, registro.id);
      await chamar('GET', rota, 401);
      await chamar('GET', detalhe, 401);
      await chamar('GET', detalhe, 404, alheio);
      if (rota !== '/estoques') {
        const filtro = rota === '/movimentacoes' ? 'produtoId' : 'estoqueId';
        const token = rota === '/movimentacoes' ? alheio : funcionario;
        const vazio = await chamar('GET', rota + '?' + filtro + '=' + idAlheio, 200, token);
        assert.deepEqual(vazio.itens ?? vazio, []);
      }
    });
  }

  await t.test('GET produtos em risco restringe o alerta ao comércio', async () => {
    const risco = await chamar('GET', riscoRota, 200, funcionario);
    assert.deepEqual(risco.produtos.map((p) => p.id), [produto.id]);
    await chamar('GET', riscoRota, 401);
    await chamar('GET', riscoRota, 404, alheio);
  });

  for (const { rota, dados, detalhe } of [
    { rota: '/estoques', dados: estoque, detalhe: estoqueRota },
    { rota: '/produtos', dados: item, detalhe: produtoRota },
    { rota: '/alertas', dados: dadosAlerta, detalhe: alertaRota },
  ]) {
    await t.test('POST, PATCH e DELETE ' + rota + ' são do proprietário', async () => {
      await chamar('POST', rota, 401, undefined, dados);
      await chamar('POST', rota, 403, funcionario, dados);
      await chamar('PATCH', detalhe, 401, undefined, {});
      await chamar('PATCH', detalhe, 403, funcionario, {});
      await chamar('PATCH', detalhe, 404, alheio, {});
      await chamar('PATCH', detalhe, 200, dono, {});
      await chamar('DELETE', detalhe, 401);
      await chamar('DELETE', detalhe, 403, funcionario);
      await chamar('DELETE', detalhe, 404, alheio);
    });
  }

  await t.test('POST movimentações aceita funcionário do mesmo comércio', async () => {
    await chamar('POST', '/movimentacoes', 401, undefined, mov);
    await chamar('POST', '/movimentacoes', 404, alheio, mov);
    await chamar('POST', '/movimentacoes', 201, funcionario, { ...mov, tipo: 'SAIDA', quantidade: 3 });
    assert.equal((await chamar('GET', produtoRota, 200, dono)).quantidade, 7);
  });

  await t.test('referências de outro comércio e tentativa de informar o dono são recusadas', async () => {
    await chamar('POST', '/estoques', 400, dono, { ...estoque, proprietarioId: outroDono.id });
    await chamar('POST', '/produtos', 404, dono, { ...item, estoqueId: localAlheio.id });
    await chamar('PATCH', produtoRota, 404, dono, { estoqueId: localAlheio.id });
    await chamar('POST', '/alertas', 404, dono, { ...dadosAlerta, estoqueId: localAlheio.id });
    await chamar('PATCH', alertaRota, 404, dono, { estoqueId: localAlheio.id });
    assert.equal((await chamar('GET', produtoRota, 200, dono)).estoqueId, local.id);
    assert.equal((await chamar('GET', alertaRota, 200, dono)).estoqueId, local.id);
  });

  await t.test('estoque legado sem dono fica fora da API', async () => {
    const [legado] = await db.query("INSERT INTO estoques(nome, localizacao, altura_cm) VALUES ('Legado', 'Térreo', 0) RETURNING id");
    await chamar('GET', '/estoques/' + legado.id, 404, dono);
    await chamar('GET', '/estoques/' + legado.id, 404, alheio);
  });

  await t.test('CORS permite apenas a origem configurada', async () => {
    const preflight = (origin) => fetch(base + '/estoques', {
      method: 'OPTIONS',
      headers: { Origin: origin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'authorization' },
    });
    const aceito = await preflight('http://localhost:5173');
    assert.equal(aceito.status, 204);
    assert.equal(aceito.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    const negado = await preflight('https://example.test');
    assert.equal(negado.headers.get('access-control-allow-origin'), null);
  });
  await t.test('erro interno devolve mensagem genérica', async (subteste) => {
    const { Estoque } = await import('../dist/estoques/entities/estoque.entity.js');
    const repo = db.getRepository(Estoque);
    subteste.mock.method(repo, 'findAndCount', () => { throw new Error('Detalhe reservado ao log do servidor.'); });
    assert.deepEqual(await chamar('GET', '/estoques', 500, dono), {
      statusCode: 500,
      message: 'Erro interno do servidor.',
    });
  });
});
