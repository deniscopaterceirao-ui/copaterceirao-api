import { StatusGame } from './StatusGame.entity';
import { Sumula } from 'src/modules/sumula/entities/Sumula.entity';
import { Player } from '../../player/Player.entity';
import { Team } from 'src/modules/team/Team.entity';
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  Column,
  OneToMany,
  CreateDateColumn,
} from 'typeorm';

@Entity()
export class PlayerInMatch {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz', nullable: true, select: false })
  createdAt?: Date;

  @ManyToOne(() => Sumula, { onDelete: 'CASCADE' })
  sumula: Sumula;
  @Column()
  sumulaId: number;

  @ManyToOne(() => Team)
  team: Team;
  @Column()
  teamId: number;

  @ManyToOne(() => Player)
  player: Player;
  @Column()
  playerId: number;

  @Column({ default: 0 })
  infractions: number;

  @OneToMany(() => StatusGame, (SGP) => SGP.playerInMatch)
  statusGame: StatusGame[];
}
