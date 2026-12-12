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
import { Category } from "./category.entity.js";

@Entity()
@Unique(["blogId", "categoryId"])
export class BlogCategories {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: "uuid" })
  blogId: string;

  @Column({ type: "int" })
  categoryId: number;

  @ManyToOne(() => Blogs, (blog) => blog.blogCategories, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "blogId" })
  blog: Relation<Blogs>;

  @ManyToOne(() => Category, (category) => category.blogCategories, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "categoryId" })
  category: Relation<Category>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
