import type { MigrationInterface, QueryRunner } from 'typeorm';

export class UsuariosEDonosDeEstoque1796000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE usuarios (
        id SERIAL PRIMARY KEY,
        email VARCHAR(254) NOT NULL CONSTRAINT usuarios_email_key UNIQUE,
        senha_hash VARCHAR(180) NOT NULL,
        papel VARCHAR(20) NOT NULL,
        proprietario_id INTEGER,
        CONSTRAINT fk_usuarios_proprietario FOREIGN KEY (proprietario_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
        CONSTRAINT usuarios_papel_check CHECK (
          (papel = 'PROPRIETARIO' AND proprietario_id IS NULL)
          OR (papel = 'FUNCIONARIO' AND proprietario_id IS NOT NULL AND proprietario_id <> id)
        )
      );
      CREATE INDEX idx_usuarios_proprietario ON usuarios(proprietario_id);
      ALTER TABLE estoques ADD COLUMN proprietario_id INTEGER;
      ALTER TABLE estoques ADD CONSTRAINT fk_estoques_proprietario
        FOREIGN KEY (proprietario_id) REFERENCES usuarios(id) ON DELETE RESTRICT;
      CREATE INDEX idx_estoques_proprietario ON estoques(proprietario_id);
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX idx_estoques_proprietario;
      ALTER TABLE estoques DROP COLUMN proprietario_id;
      DROP TABLE usuarios;
    `);
  }
}
