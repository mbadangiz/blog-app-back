import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
  type Relation,
} from "typeorm";
import { Users } from "./user.entity.js";

@Entity()
export class Profile {
  @PrimaryColumn({ type: "int" })
  userId: number;

  @OneToOne(() => Users, (user) => user.profile, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: Relation<Users>;

  @Column({ type: "varchar", nullable: true })
  fname: string;

  @Column({ type: "varchar", nullable: true })
  lname: string;

  @Column({ type: "varchar", nullable: true })
  website: string;

  @Column({ type: "varchar", length: 400, nullable: true })
  bio: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  avatar: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
