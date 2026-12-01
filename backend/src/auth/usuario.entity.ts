import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';

export enum Papel {
  PROPRIETARIO = 'PROPRIETARIO',
  FUNCIONARIO = 'FUNCIONARIO',
}

@Entity('usuarios')
@Unique('usuarios_email_key', ['email'])
@Index('idx_usuarios_proprietario', ['proprietarioId'])
@Check('usuarios_papel_check', "(papel = 'PROPRIETARIO' AND proprietario_id IS NULL) OR (papel = 'FUNCIONARIO' AND proprietario_id IS NOT NULL AND proprietario_id <> id)")
export class Usuario {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 254 })
  email!: string;

  @Column({ name: 'senha_hash', type: 'varchar', length: 180, select: false })
  senhaHash!: string;

  @Column({ type: 'varchar', length: 20 })
  papel!: Papel;

  @Column({ name: 'proprietario_id', type: 'integer', nullable: true })
  proprietarioId!: number | null;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'proprietario_id', foreignKeyConstraintName: 'fk_usuarios_proprietario' })
  proprietario!: Usuario | null;
}
