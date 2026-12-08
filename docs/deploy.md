# Implantação com PostgreSQL no Neon

A demonstração usa um banco de teste com dados fictícios. A API pode rodar no Render ou no notebook da equipe. Em ambos os casos, use o banco do Neon e teste o ambiente antes da apresentação.

## 1. Preparar o banco e as contas de demonstração

1. No Neon, crie o projeto da demonstração. Em **Connect**, escolha **Direct connection** e copie a URL com `sslmode=require`. Guarde a URL para preencher `DATABASE_URL`. Use o valor inteiro, inclusive outros parâmetros fornecidos pelo Neon. [Conexão do Neon](https://neon.com/docs/connect/connect-from-any-app)
2. No terminal da pasta `backend`, use Node.js 24. Os comandos abaixo funcionam no Windows PowerShell. Variáveis configuradas na sessão temporária apontam para o Neon e têm precedência sobre o `.env` local.

```powershell
$env:DATABASE_URL = [Net.NetworkCredential]::new('', (Read-Host 'Conexão direta do Neon' -AsSecureString)).Password
$env:JWT_SECRET = node -p "require('node:crypto').randomBytes(32).toString('hex')"
$env:SEED_OWNER_EMAIL = 'dono.demo@example.test'
npm ci
npm run migration:run
```

3. Cadastre as contas com senhas de demonstração diferentes, de pelo menos 12 caracteres.

```powershell
$env:NOVO_USUARIO_SENHA = [Net.NetworkCredential]::new('', (Read-Host 'Senha do dono do comércio A' -AsSecureString)).Password
npm run usuarios:criar -- dono.demo@example.test PROPRIETARIO
$env:NOVO_USUARIO_SENHA = [Net.NetworkCredential]::new('', (Read-Host 'Senha do funcionário do comércio A' -AsSecureString)).Password
npm run usuarios:criar -- funcionario.demo@example.test FUNCIONARIO dono.demo@example.test
$env:NOVO_USUARIO_SENHA = [Net.NetworkCredential]::new('', (Read-Host 'Senha do dono do comércio B' -AsSecureString)).Password
npm run usuarios:criar -- outro.demo@example.test PROPRIETARIO
Remove-Item Env:NOVO_USUARIO_SENHA
npm run seed
```

4. Confira no painel do Neon se as tabelas e os 30 produtos do seed estão presentes. O dono e o funcionário do comércio A devem enxergá-los. O dono do comércio B deve receber 404 ao tentar consultar pelo ID de um produto do comércio A e uma lista vazia em `GET /produtos`.
5. O CI usa um PostgreSQL descartável. Caso a equipe rode o E2E com Neon, aponte `TEST_DATABASE_URL` para outro banco, de uso exclusivo dos testes.

## 2. API online no Render

Crie um **Web Service** a partir do repositório e da versão revisada. Use um único serviço para a demonstração. [Serviços web no Render](https://render.com/docs/web-services)

| Campo | Valor |
| --- | --- |
| Branch | `main` |
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm ci --include=dev && npm run build` |
| Start Command | `npm run migration:run:prod && npm run start:prod` |
| Health Check Path | `/health` |

Em **Environment**, configure `NODE_ENV=production`, `NODE_VERSION=24.19.0`, `DATABASE_URL` e uma `JWT_SECRET` nova, gerada com o mesmo comando do passo 1. O Render fornece a porta. Configure `CORS_ORIGINS` se existir um cliente web em outro endereço. O Swagger servido pela própria API funciona na mesma origem. O deploy roda apenas as migrações pendentes. As contas e o seed são preparados uma vez no passo 1.

Teste `/health`, `/api/docs` e os três logins pelo endereço publicado, de preferência também pelo 4G/5G. Na versão gratuita, o serviço pode suspender após um período ocioso. Aqueça a API e o banco alguns minutos antes da apresentação. [Plano gratuito do Render](https://render.com/docs/free)

## 3. Reserva no notebook

No terminal que já tem as variáveis do Neon, rode `npm run start:prod` após a compilação e as migrações. Abra `http://localhost:3000/health` e `http://localhost:3000/api/docs`. Leve o notebook com Node e as dependências instaladas. Teste a conexão na faculdade e tenha um ponto de acesso móvel disponível.

## 4. Operação

- `GET /health` responde 200 com `{"status":"ok"}` se a consulta ao banco funcionar. Em falha no banco, a API responde 503.
- `POST /auth/login` permite cinco requisições por minuto por IP. A próxima recebe 429 com `Retry-After`. O limite vale para o login e é mantido na memória do processo. Faça o ensaio de bloqueio separado da demonstração principal.
- O proprietário pode administrar os recursos de seu comércio. O funcionário pode consultar os recursos e registrar movimentações. Mantenha acesso separado para o comércio B para comprovar o isolamento.
- Mantenha as credenciais fora do GitHub, de capturas de tela e dos registros da apresentação. Para operação depois da disciplina, documente quem administra as contas, o custo do plano escolhido e o backup com restauração em um banco separado.
