import {
  Column,
  Entity,
  OneToOne,
  PrimaryColumn,
  type Relation,
} from "typeorm";
import { Profile } from "./profile.entity.js";

@Entity()
export class Users {
  @PrimaryColumn({ type: "int" })
  id: number;

  @Column({ type: "varchar", length: 30, unique: true })
  username: string;

  @Column({ type: "varchar", length: 60, unique: true })
  email: string;

  @Column({
    type: "varchar",
    length: 150,
  })
  hashedPassword: string;

  @OneToOne(() => Profile, (profile) => profile.user)
  profile: Relation<Profile>;
}
