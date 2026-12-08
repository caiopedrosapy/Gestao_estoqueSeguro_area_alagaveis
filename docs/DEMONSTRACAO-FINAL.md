# Demonstração final do G4

**Quarta, 9/12, às 20h.** A planilha organiza apresentações em intervalos de 20 minutos. Ensaiem aproximadamente 13 minutos de exposição e demonstração, com margem para as perguntas e as trocas de tela. Os tempos abaixo são uma proposta de ensaio.

Na gravação de 1/12, por volta de 1h11, o professor pede o projeto funcionando ao vivo no Swagger, com alguns cadastros, consultas, autenticação, explicação e perguntas para a equipe. Na planilha publicada depois, o banco escolhido para a demonstração é o PostgreSQL do Neon. A API pode funcionar no Render ou no notebook conectado ao Neon.

## Antes de apresentar

- Deixe abertas as abas do /health, /api/docs, pull requests, última execução verde do CI e resultado da medição de consultas.
- Tenha três contas fictícias prontas. Proprietário A, funcionário A e proprietário B. Teste o login e confira os papéis antes de projetar. Evite repetir tentativas em sequência, porque o login tem limite de cinco requisições por minuto por IP.
- Use um único notebook para conduzir o Swagger. Tenha a alternativa local documentada e já testada. Aqueça a instância e a conexão com o Neon alguns minutos antes.
- Use o [procedimento de implantação](deploy.md). Se ainda houver observações do teste com usuário para corrigir, faça antes do ensaio final.
- Separe a rota e um ID do comércio A, anote o saldo inicial do item da demonstração e confira o valor de `produtoId` e `alertaId` gerados durante o ensaio. No dia, use os IDs retornados pelas requisições.

## Roteiro ao vivo

| Tempo | Pessoa sugerida | O que mostrar |
| --- | --- | --- |
| 0–2 min | Caio | Explique o problema dos pequenos comércios em áreas alagáveis de Palmares. Parta de uma situação reconhecível, como decidir quais mercadorias do térreo mover em caso de chuva forte. Abra o /health e o Swagger. |
| 2–6 min | Rildo | Entre como proprietário A. Cadastre um local vulnerável e um produto prioritário, registre entrada de 10 e saída de 3, confirme saldo 7 e registre um alerta ALTO ativo. Consulte os produtos em risco e mostre o item. |
| 6–9 min | David | Mostre a listagem paginada relacionada. Abra o log do ensaio com páginas de 5 e 20 itens, explique a quantidade de SELECTs e a ausência de N+1. Mostre que o esquema se forma com as migrações versionadas. |
| 9–13 min | Alberto | Mostre a conta de funcionário do comércio A consultando o produto e recebendo 403 numa escrita reservada ao proprietário. Mostre a conta de proprietário B recebendo 404 no ID do comércio A. Abra o CI para mostrar os testes, incluindo o limite do login. Cite uma observação real do teste de usuário e a mudança feita a partir dela. |

### Requisições para o cenário principal

1. `POST /auth/login`, em seguida **Authorize** com o token do proprietário A.
2. `POST /estoques` com `{"nome":"Depósito Demo","localizacao":"Térreo","alturaCm":20,"seguro":false}`.
3. `POST /produtos` com `{"nome":"Arroz Demo","categoria":"Alimentos","estoqueId":ID_DO_LOCAL,"prioritario":true}`.
4. Duas chamadas a `POST /movimentacoes` com o `produtoId` recebido. Use `{"tipo":"ENTRADA","quantidade":10}` na primeira e `{"tipo":"SAIDA","quantidade":3}` na segunda, incluindo o ID nas duas.
5. `GET /produtos/{id}` do item criado. Mostre `quantidade: 7`.
6. `POST /alertas` com `{"estoqueId":ID_DO_LOCAL,"titulo":"Risco de alagamento","nivel":"ALTO","descricao":"Alerta manual para a demonstração","ativo":true}`.
7. `GET /alertas/{id}/produtos-em-risco` com o ID do alerta. Mostre o arroz na resposta. O alerta é registrado manualmente pelo comércio e o sistema identifica os produtos afetados.
8. Troque o token pelo de funcionário A. Consulte o mesmo produto, depois repita o cadastro do item 2 para mostrar o 403. Troque para proprietário B e consulte o mesmo ID do item 5 para mostrar o 404.

Para mostrar N+1, o `npm run verify:entrega` faz duas consultas paginadas à API em ambiente de demonstração, usando `SEED_OWNER_EMAIL` e `SEED_OWNER_PASSWORD` do proprietário do seed. Compare quantos SELECTs ocorreram ao carregar páginas de 5 e 20 itens. Em N+1, a busca de relações dentro de um laço faria a contagem crescer junto com a página. Ensaie o comando antes, pois ele também verifica a restrição de exclusão e reescreve o relatório de evidência local.

## Perguntas para o ensaio com os quatro

- **Quem decide a permissão?** O guard valida o JWT, consulta o usuário no banco e identifica seu papel e seu comércio. O serviço filtra pelo proprietário vinculado à sessão, inclusive nas listagens e nos vínculos.
- **Qual a diferença entre 401, 403 e 404 neste projeto?** 401 é sessão inválida ou ausente, 403 é método reservado a outro papel e 404 é recurso ausente ou que está fora do comércio da sessão.
- **Dois funcionários podem retirar o mesmo saldo?** A movimentação ocorre em transação com bloqueio da linha do produto. Cada saída verifica o saldo já atualizado pela operação anterior. A regra tem teste concorrente.
- **Por que o pedido de alerta devolve só alguns produtos?** A regra exige alerta alto e ativo, local vulnerável e saldo positivo. Produtos prioritários aparecem primeiro.
- **O que acontece aos dados ao publicar?** A inicialização executa as migrações pendentes. A pasta mudou e os nomes já gravados no banco foram mantidos. O /health confirma uma consulta real ao banco.
- **O que cada pessoa deve saber?** Cada integrante deve conseguir explicar o caminho do login até a consulta por comércio e pelo menos uma regra que outra pessoa implementou. Conversem sobre o código antes, como o professor pediu na arguição.

## Se algo falhar na hora

Se o Render estiver acordando ou indisponível, mostre a API no notebook já conectado ao Neon. Se a internet do laboratório falhar, tente a rede móvel. Tenha uma gravação breve de um ensaio real, com o fluxo, o bloqueio de acesso e o ambiente visíveis, para complementar a explicação se a execução ao vivo falhar.
