import { isEmail, maxLength, minLength } from 'class-validator';
import { IsNull } from 'typeorm';
import { senhaHash } from '../auth/senha.js';
import { Papel, Usuario } from '../auth/usuario.entity.js';
import { Estoque } from '../estoques/entities/estoque.entity.js';
import db from './data-source.js';

async function executar() {
  const [acao, emailInformado, ...argumentos] = process.argv.slice(2);
  const email = emailInformado?.trim().toLowerCase();
  if (!email || !isEmail(email) || !maxLength(email, 254)) {
    throw new Error('Informe um e-mail válido.');
  }
  await db.initialize();
  try {
    const usuarios = db.getRepository(Usuario);
    if (acao === 'adotar') {
      const [idInformado] = argumentos;
      if (argumentos.length !== 1 || !idInformado || !/^[1-9]\d*$/.test(idInformado) || Number(idInformado) > 2147483647) {
        throw new Error('Informe exatamente um ID válido de estoque legado.');
      }
      const proprietario = await usuarios.findOneBy({ email, papel: Papel.PROPRIETARIO });
      if (!proprietario) throw new Error('Proprietário não cadastrado.');
      const atualizado = await db.getRepository(Estoque).update(
        { id: Number(idInformado), proprietarioId: IsNull() },
        { proprietarioId: proprietario.id },
      );
      if (!atualizado.affected) throw new Error('Estoque inexistente ou já vinculado.');
      console.log('Estoque legado vinculado.');
      return;
    }

    const [papel, emailProprietario] = argumentos;
    if (acao !== 'criar' || (papel !== Papel.PROPRIETARIO && papel !== Papel.FUNCIONARIO)) {
      throw new Error('Use criar EMAIL PROPRIETARIO ou criar EMAIL FUNCIONARIO EMAIL_DO_PROPRIETARIO.');
    }
    const senha = process.env.NOVO_USUARIO_SENHA;
    if (!senha || !minLength(senha, 12) || !maxLength(senha, 128)) {
      throw new Error('Defina NOVO_USUARIO_SENHA com 12 a 128 caracteres.');
    }
    let proprietarioId: number | null = null;
    if (papel === Papel.FUNCIONARIO) {
      const proprietario = await usuarios.findOneBy({
        email: emailProprietario?.trim().toLowerCase() ?? '',
        papel: Papel.PROPRIETARIO,
      });
      if (!proprietario) throw new Error('Informe o e-mail de um proprietário cadastrado.');
      proprietarioId = proprietario.id;
    }
    if (await usuarios.existsBy({ email })) throw new Error('E-mail já cadastrado.');
    await usuarios.insert({ email, senhaHash: await senhaHash(senha), papel, proprietarioId });
    console.log('Usuário cadastrado: ' + papel);
  } finally {
    await db.destroy();
  }
}

executar().catch((error: unknown) => {
  const causa = error as { name?: string; message?: string };
  console.error(causa.name === 'Error' ? causa.message : 'Falha na operação do banco. Confira o serviço e as migrações.');
  process.exitCode = 1;
});
