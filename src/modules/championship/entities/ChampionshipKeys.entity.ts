import { Sumula } from 'src/modules/sumula/entities/Sumula.entity';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import { Championship } from './Championship.entity';

@Entity()
export class ChampionshipKeys {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', nullable: true, select: false })
  createdAt?: Date;

  @Column()
  name: string;

  @ManyToOne(() => Championship)
  championship: Championship;

  @Column()
  championshipId: number;

  @OneToMany(() => Sumula, (sumula) => sumula.championshipKeys)
  sumulas?: Sumula[];
}
