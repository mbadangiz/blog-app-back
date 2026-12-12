import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from "typeorm";
import { Blogs } from "./blogs.entity.js";
import { Users } from "./user.entity.js";

@Entity()
export class Comment {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  blogId: string;

  @Column({ type: "int" })
  userId: number;

  @Column({ type: "varchar", length: 500 })
  content: string;

  @ManyToOne(() => Blogs, (blog) => blog.comments, { onDelete: "CASCADE" })
  @JoinColumn({ name: "blogId" })
  blog: Relation<Blogs>;

  @ManyToOne(() => Users, (user) => user.comments, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: Relation<Users>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
