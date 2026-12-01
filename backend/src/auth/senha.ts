import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

const saltFicticio = Buffer.alloc(16);
const derivar = (senha: string, salt: Buffer) => new Promise<Buffer>((resolve, reject) => {
  scrypt(senha, salt, 64, (error, chave) => {
    if (error) reject(error);
    else resolve(chave);
  });
});

export async function senhaHash(senha: string): Promise<string> {
  const salt = randomBytes(16);
  const chave = await derivar(senha, salt);
  return salt.toString('hex') + ':' + chave.toString('hex');
}

export async function senhaValida(senha: string, hash?: string): Promise<boolean> {
  const [salt, chave] = hash?.split(':') ?? [];
  const esperada = chave ? Buffer.from(chave, 'hex') : Buffer.alloc(64);
  const recebida = await derivar(senha, salt ? Buffer.from(salt, 'hex') : saltFicticio);
  return esperada.length === recebida.length && timingSafeEqual(recebida, esperada) && hash !== undefined;
}
