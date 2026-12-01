# P3 parcial

## Preparar o backend

1. Em `backend`, rode `npm ci`.
2. Use o `.env.example` como referência para o seu `.env`. Configure `DATABASE_URL` e `TEST_DATABASE_URL` com bancos distintos. Gere a chave JWT com `node -p "require('node:crypto').randomBytes(32).toString('hex')"` e guarde o resultado em `JWT_SECRET` no `.env`. Em `CORS_ORIGINS`, liste as origens do front-end, separadas por vírgula. Sem essa variável, chamadas de outras origens ficam bloqueadas pelo navegador.
3. Aplique as migrações com `npm run migration:run`. Confira o esquema com `npm run migration:check`.
4. No PowerShell, configure uma senha temporariamente na sessão e crie o proprietário.

```powershell
$env:NOVO_USUARIO_SENHA = Read-Host 'Senha do proprietário (12 a 128 caracteres)' -MaskInput
npm run usuarios:criar -- dono@example.test PROPRIETARIO
Remove-Item Env:NOVO_USUARIO_SENHA
```

5. Cadastre um funcionário vinculado ao proprietário. Use uma senha própria para a segunda conta.

```powershell
$env:NOVO_USUARIO_SENHA = Read-Host 'Senha do funcionário (12 a 128 caracteres)' -MaskInput
npm run usuarios:criar -- funcionario@example.test FUNCIONARIO dono@example.test
Remove-Item Env:NOVO_USUARIO_SENHA
```

O parâmetro `-MaskInput` requer PowerShell 7. No PowerShell do Windows, use `[Net.NetworkCredential]::new('', (Read-Host 'Senha' -AsSecureString)).Password` no lugar de `Read-Host 'Senha' -MaskInput`.

6. Para popular o ambiente, configure `SEED_OWNER_EMAIL=dono@example.test` no `.env`, depois rode `npm run seed`. Suba a API com `npm run start:dev` e abra `http://localhost:3000/api/docs`.
7. No Swagger, faça `POST /auth/login` com `email` e `senha`. Copie o `accessToken`, clique em **Authorize** e cole o token. Em Postman ou curl, envie `Authorization: Bearer <token>`.

## Permissões da API

| Recurso e operação | Proprietário do comércio | Funcionário do comércio |
| --- | --- | --- |
| Estoques, produtos e alertas | Listar, consultar, criar, alterar e remover | Listar e consultar |
| Movimentações | Listar, consultar e registrar | Listar, consultar e registrar |
| Produtos em risco de um alerta | Consultar | Consultar |

Sem token válido, a API devolve 401. O funcionário recebe 403 nas operações reservadas ao proprietário. Um detalhe ou vínculo de outro comércio recebe 404. Listagens retornam apenas registros do comércio da sessão. A API valida o token e consulta o vínculo do usuário no banco. Pelo Swagger, o login e o contrato continuam acessíveis.

A migração preserva estoques da P2. Até que a equipe atribua cada estoque anterior ao proprietário certo, ele fica fora da API. A atribuição também dá acesso aos produtos, movimentos e alertas que já pertencem ao estoque. Para vincular um estoque legado pelo ID, após conferir o dono correto:

```powershell
npm run usuarios:adotar-estoque -- dono@example.test ID_DO_ESTOQUE
```

A chave estrangeira de usuário bloqueia excluir um proprietário com funcionários ou estoques vinculados. A senha fica no banco como hash com salt. O token expira em uma hora. Os erros internos retornam código e mensagem genérica. O detalhe fica nos logs do servidor.

## Testes

```powershell
npm run lint
npm test
npm run test:e2e
npm run openapi:generate
git diff --exit-code -- openapi.json
```

Para repetir a checagem das listagens da P2, configure `SEED_OWNER_EMAIL` e `SEED_OWNER_PASSWORD` localmente, rode o seed e execute `npm run verify:entrega`. Para repetir o cenário anterior com login, use as mesmas variáveis de ambiente no terminal e execute `docs/Demonstracao_P2.ps1` com a API aberta.

## GitHub e AVEA

1. Abra o PR para `main` e confirme que o job `backend` do workflow **Validar backend** ficou verde.
2. O administrador do repositório deve configurar **Settings → Branches → Add classic branch protection rule**. Em **Branch name pattern**, use `main`. Marque **Require status checks to pass before merging** e selecione **backend**. Para a regra valer para administradores, ative também **Do not allow bypassing the above settings**. [Documentação do GitHub](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/managing-a-branch-protection-rule).
3. Confira a devolutiva da P2 e aplique os ajustes correspondentes, se houver.
4. Faça um envio pela equipe no AVEA com o link do PR ou commit da entrega, o link da execução verde desse PR ou commit e os nomes dos integrantes.
