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
export class BlogFavorites {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  blogId: string;

  @Column({ type: "int" })
  userId: number;

  @ManyToOne(() => Blogs, (blog) => blog.blogFavorites, { onDelete: "CASCADE" })
  @JoinColumn({ name: "blogId" })
  blog: Relation<Blogs>;

  @ManyToOne(() => Users, (user) => user.blogFavorites, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: Relation<Users>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
