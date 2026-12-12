import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import { BlogSortBy, type GetBlogsQueryDto } from "./dto/blogs.dto.js";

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
}
