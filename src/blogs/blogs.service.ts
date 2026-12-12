import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import {
  BlogSortBy,
  type GetBlogsQueryDto,
  type GetTopAuthorsQueryDto,
} from "./dto/blogs.dto.js";

export interface TopAuthorItem {
  id: number;
  username: string;
  name: string;
  bio: string | null;
  avatar: string | null;
  blogCount: number;
}

interface TopAuthorRawRow {
  id: number;
  username: string;
  fname: string | null;
  lname: string | null;
  bio: string | null;
  avatar: string | null;
  blogCount: string;
}

export interface BlogListItem {
  id: string;
  userId: number;
  title: string;
  summary: string | null;
  totalLikes: number;
  averageRates: number;
  images: string | null;
  thumbnail: string | null;
  isCurrentUserLiked: boolean;
  createdAt: Date;
  updatedAt: Date;
  user: {
    id: number;
    username: string;
  } | null;
  categories: string[];
}

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(Blogs)
    private readonly blogsRepository: Repository<Blogs>,
  ) {}

  async findAll(
    query: GetBlogsQueryDto,
  ): Promise<PaginatedResult<BlogListItem>> {
    const currentPage = query.page ?? 1;
    const perPage = query.perPage ?? 14;
    const sortBy = query.sortBy ?? BlogSortBy.NEWEST;

    const qb = this.blogsRepository
      .createQueryBuilder("blog")
      .select([
        "blog.id",
        "blog.userId",
        "blog.title",
        "blog.summary",
        "blog.totalLikes",
        "blog.averageRates",
        "blog.images",
        "blog.thumbnail",
        "blog.isCurrentUserLiked",
        "blog.createdAt",
        "blog.updatedAt",
      ])
      .leftJoin("blog.blogCategories", "blogCategory")
      .leftJoin("blogCategory.category", "category")
      .addSelect(["blogCategory.id", "category.id", "category.name"])
      .leftJoin("blog.user", "user")
      .addSelect(["user.id", "user.username"]);

    if (query.search) {
      qb.andWhere("blog.title ILIKE :search", {
        search: `%${query.search}%`,
      });
    }

    if (query.categoryId !== undefined) {
      qb.innerJoin(
        "blog.blogCategories",
        "filterCategory",
        "filterCategory.categoryId = :categoryId",
        { categoryId: query.categoryId },
      );
    }

    switch (sortBy) {
      case BlogSortBy.OLDEST:
        qb.orderBy("blog.createdAt", "ASC");
        break;
      case BlogSortBy.POPULAR:
        qb.orderBy("blog.totalLikes", "DESC").addOrderBy(
          "blog.createdAt",
          "DESC",
        );
        break;
      case BlogSortBy.HIGHEST_RATED:
        qb.orderBy("blog.averageRates", "DESC").addOrderBy(
          "blog.createdAt",
          "DESC",
        );
        break;
      case BlogSortBy.NEWEST:
      default:
        qb.orderBy("blog.createdAt", "DESC");
        break;
    }

    qb.skip((currentPage - 1) * perPage).take(perPage);

    const [items, totalData] = await qb.getManyAndCount();
    const totalPage = Math.ceil(totalData / perPage);

    const data: BlogListItem[] = items.map((blog) => ({
      id: blog.id,
      userId: blog.userId,
      title: blog.title,
      summary: blog.summary ?? null,
      totalLikes: blog.totalLikes,
      averageRates: blog.averageRates,
      images: blog.images ?? null,
      thumbnail: blog.thumbnail ?? null,
      isCurrentUserLiked: blog.isCurrentUserLiked,
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
      user: blog.user
        ? {
            id: blog.user.id,
            username: blog.user.username,
          }
        : null,
      categories:
        blog.blogCategories
          ?.map((bc) => bc.category?.name)
          .filter((name): name is string => Boolean(name)) ?? [],
    }));

    return {
      data,
      meta: {
        currentPage,
        totalPage,
        perPage,
        totalData,
      },
    };
  }

  async getTopAuthors(query: GetTopAuthorsQueryDto): Promise<TopAuthorItem[]> {
    const limit = query.count ?? 4;

    const rows = await this.blogsRepository
      .createQueryBuilder("blog")
      .innerJoin("blog.user", "user")
      .leftJoin("user.profile", "profile")
      .select("user.id", "id")
      .addSelect("user.username", "username")
      .addSelect("profile.fname", "fname")
      .addSelect("profile.lname", "lname")
      .addSelect("profile.bio", "bio")
      .addSelect("profile.avatar", "avatar")
      .addSelect("COUNT(blog.id)", "blogCount")
      .groupBy("user.id")
      .addGroupBy("profile.userId")
      .orderBy('"blogCount"', "DESC")
      .addOrderBy("user.id", "ASC")
      .limit(limit)
      .getRawMany<TopAuthorRawRow>();

    return rows.map((row) => {
      const fullName = [row.fname, row.lname].filter(Boolean).join(" ").trim();
      return {
        id: Number(row.id),
        username: row.username,
        name: fullName || row.username,
        bio: row.bio ?? null,
        avatar: row.avatar ?? null,
        blogCount: Number(row.blogCount),
      };
    });
  }
}
