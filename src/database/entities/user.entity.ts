import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from "typeorm";
import { BlogLikes } from "./blog-likes.entity.js";
import { Blogs } from "./blogs.entity.js";
import { Comment } from "./comment.entity.js";
import { Profile } from "./profile.entity.js";

@Entity()
export class Users {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "varchar", length: 30, unique: true })
  username: string;

  @Column({ type: "varchar", length: 60, unique: true })
  email: string;

  @Column({ type: "varchar" })
  hashedPassword: string;

  @OneToOne(() => Profile, (profile) => profile.user, { cascade: true })
  profile: Relation<Profile>;

  @OneToMany(() => Blogs, (blog) => blog.user)
  blogs: Relation<Blogs[]>;

  @OneToMany(() => Comment, (comment) => comment.user)
  comments: Relation<Comment[]>;

  @OneToMany(() => BlogLikes, (blogLike) => blogLike.user)
  blogLikes: Relation<BlogLikes[]>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
