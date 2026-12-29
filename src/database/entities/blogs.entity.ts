import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  type Relation,
} from "typeorm";
import { BlogCategories } from "./blog-categories.entity.js";
import { BlogFavorites } from "./blog-favorites.entity.js";
import { BlogLikes } from "./blog-likes.entity.js";
import { BlogRatings } from "./blog-ratings.entity.js";
import { Comment } from "./comment.entity.js";
import { Users } from "./user.entity.js";

export enum BlogStatus {
  PUBLISHED = "published",
  DRAFT = "draft",
}

@Entity()
export class Blogs {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "int" })
  userId: number;

  @ManyToOne(() => Users, (user) => user.blogs, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user: Relation<Users>;

  @Column({ type: "varchar", length: 150 })
  title: string;

  @Column({ type: "text" })
  content: string;

  @Column({ type: "text", nullable: true })
  summary: string;

  @Column({ type: "int", default: 0 })
  totalLikes: number;

  @Column({ type: "int", default: 0 })
  views: number;

  @Column({ type: "float", default: 0 })
  averageRates: number;

  @Column({ type: "varchar", length: 255, nullable: true })
  images: string;

  @Column({ type: "varchar", length: 255, nullable: true })
  thumbnail: string;

  @Column({ type: "boolean", default: false })
  isCurrentUserLiked: boolean;

  @Column({ type: "varchar", length: 20, default: BlogStatus.PUBLISHED })
  status: BlogStatus;

  @OneToMany(() => BlogCategories, (blogCategory) => blogCategory.blog)
  blogCategories: Relation<BlogCategories[]>;

  @OneToMany(() => Comment, (comment) => comment.blog)
  comments: Relation<Comment[]>;

  @OneToMany(() => BlogLikes, (blogLike) => blogLike.blog)
  blogLikes: Relation<BlogLikes[]>;

  @OneToMany(() => BlogFavorites, (blogFavorite) => blogFavorite.blog)
  blogFavorites: Relation<BlogFavorites[]>;

  @OneToMany(() => BlogRatings, (blogRating) => blogRating.blog)
  blogRatings: Relation<BlogRatings[]>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
