import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
  type Relation,
} from "typeorm";
import { Blogs } from "./blogs.entity.js";
import { Users } from "./user.entity.js";

@Entity()
@Unique(["blogId", "userId"])
export class BlogRatings {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  blogId: string;

  @Column({ type: "int" })
  userId: number;

  @Column({ type: "int" })
  rate: number;

  @ManyToOne(() => Blogs, (blog) => blog.blogRatings, { onDelete: "CASCADE" })
  @JoinColumn({ name: "blogId" })
  blog: Relation<Blogs>;

  @ManyToOne(() => Users, (user) => user.blogRatings, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: Relation<Users>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
