import { Check, Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Usuario } from '../../auth/usuario.entity.js';

@Entity('estoques')
@Index('idx_estoques_proprietario', ['proprietarioId'])
@Check('estoques_nome_check', "btrim(nome) <> ''")
@Check('estoques_localizacao_check', "btrim(localizacao) <> ''")
@Check('estoques_altura_cm_check', 'altura_cm >= 0')
export class Estoque {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar', length: 120 })
  nome!: string;

  @Column({ type: 'varchar', length: 200 })
  localizacao!: string;

  @Column({ name: 'altura_cm', type: 'integer' })
  alturaCm!: number;

  @Column({ type: 'boolean', default: false })
  seguro!: boolean;

  @Column({ name: 'proprietario_id', type: 'integer', nullable: true })
  proprietarioId!: number | null;

  @ManyToOne(() => Usuario, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'proprietario_id', foreignKeyConstraintName: 'fk_estoques_proprietario' })
  proprietario!: Usuario | null;
}
