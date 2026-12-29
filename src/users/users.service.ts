import { Injectable, UnauthorizedException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { BlogFavorites } from "../database/entities/blog-favorites.entity.js";
import { BlogLikes } from "../database/entities/blog-likes.entity.js";
import { Blogs, BlogStatus } from "../database/entities/blogs.entity.js";
import { Users } from "../database/entities/user.entity.js";
import { type GetMyBlogsQueryDto, MyBlogSortBy } from "./dto/users.dto.js";

export interface UserProfileResponse {
  id: number;
  username: string;
  email: string;
  fname: string | null;
  lname: string | null;
  fullName: string;
  website: string | null;
  bio: string | null;
  avatar: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface DashboardStatsResponse {
  myBlogs: {
    total: number;
    published: number;
    drafts: number;
  };
  totalViews: {
    total: number;
    recent: number;
  };
  totalLikes: {
    total: number;
    recent: number;
  };
  favorites: {
    total: number;
  };
}

export interface MyBlogListItem {
  id: string;
  title: string;
  summary: string | null;
  status: BlogStatus;
  views: number;
  totalLikes: number;
  averageRates: number;
  images: string | null;
  thumbnail: string | null;
  categories: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface DashboardBlogStatsRow {
  totalBlogs: string;
  publishedBlogs: string;
  draftBlogs: string;
  totalViews: string;
  totalLikes: string;
}

const RECENT_DAYS_WINDOW = 30;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
    @InjectRepository(Blogs)
    private readonly blogsRepository: Repository<Blogs>,
    @InjectRepository(BlogLikes)
    private readonly blogLikesRepository: Repository<BlogLikes>,
    @InjectRepository(BlogFavorites)
    private readonly blogFavoritesRepository: Repository<BlogFavorites>,
  ) {}

  async getProfile(userId: number): Promise<UserProfileResponse> {
    const user = await this.usersRepository
      .createQueryBuilder("user")
      .leftJoin("user.profile", "profile")
      .select([
        "user.id",
        "user.username",
        "user.email",
        "user.createdAt",
        "user.updatedAt",
      ])
      .addSelect([
        "profile.fname",
        "profile.lname",
        "profile.website",
        "profile.bio",
        "profile.avatar",
      ])
      .where("user.id = :userId", { userId })
      .getOne();

    if (!user) {
      throw new UnauthorizedException("User account not found");
    }

    const fname = user.profile?.fname ?? null;
    const lname = user.profile?.lname ?? null;
    const fullName = [fname, lname].filter(Boolean).join(" ").trim();

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      fname,
      lname,
      fullName: fullName || user.username,
      website: user.profile?.website ?? null,
      bio: user.profile?.bio ?? null,
      avatar: user.profile?.avatar ?? null,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async getDashboardStats(userId: number): Promise<DashboardStatsResponse> {
    await this.ensureUserExists(userId);

    const sinceDate = new Date(
      Date.now() - RECENT_DAYS_WINDOW * 24 * 60 * 60 * 1000,
    );

    const [blogStats, recentLikesCount, favoritesCount] = await Promise.all([
      this.blogsRepository
        .createQueryBuilder("blog")
        .select("COUNT(blog.id)", "totalBlogs")
        .addSelect(
          "COUNT(blog.id) FILTER (WHERE blog.status = :published)",
          "publishedBlogs",
        )
        .addSelect(
          "COUNT(blog.id) FILTER (WHERE blog.status = :draft)",
          "draftBlogs",
        )
        .addSelect("COALESCE(SUM(blog.views), 0)", "totalViews")
        .addSelect("COALESCE(SUM(blog.totalLikes), 0)", "totalLikes")
        .where("blog.userId = :userId", { userId })
        .setParameters({
          published: BlogStatus.PUBLISHED,
          draft: BlogStatus.DRAFT,
        })
        .getRawOne<DashboardBlogStatsRow>(),
      this.blogLikesRepository
        .createQueryBuilder("like")
        .innerJoin("like.blog", "blog")
        .where("blog.userId = :userId", { userId })
        .andWhere("like.createdAt >= :sinceDate", { sinceDate })
        .getCount(),
      this.blogFavoritesRepository.count({
        where: { userId },
      }),
    ]);

    return {
      myBlogs: {
        total: Number(blogStats?.totalBlogs ?? 0),
        published: Number(blogStats?.publishedBlogs ?? 0),
        drafts: Number(blogStats?.draftBlogs ?? 0),
      },
      totalViews: {
        total: Number(blogStats?.totalViews ?? 0),
        recent: 0,
      },
      totalLikes: {
        total: Number(blogStats?.totalLikes ?? 0),
        recent: recentLikesCount,
      },
      favorites: {
        total: favoritesCount,
      },
    };
  }

  async getMyBlogs(
    userId: number,
    query: GetMyBlogsQueryDto,
  ): Promise<PaginatedResult<MyBlogListItem>> {
    await this.ensureUserExists(userId);

    const currentPage = query.page ?? 1;
    const perPage = query.perPage ?? 10;
    const sortBy = query.sortBy ?? MyBlogSortBy.NEWEST;

    const qb = this.blogsRepository
      .createQueryBuilder("blog")
      .select([
        "blog.id",
        "blog.title",
        "blog.summary",
        "blog.status",
        "blog.views",
        "blog.totalLikes",
        "blog.averageRates",
        "blog.images",
        "blog.thumbnail",
        "blog.createdAt",
        "blog.updatedAt",
      ])
      .leftJoin("blog.blogCategories", "blogCategory")
      .leftJoin("blogCategory.category", "category")
      .addSelect(["blogCategory.id", "category.id", "category.name"])
      .where("blog.userId = :userId", { userId });

    if (query.status !== undefined) {
      qb.andWhere("blog.status = :status", { status: query.status });
    }

    if (query.search) {
      qb.andWhere("blog.title ILIKE :search", {
        search: `%${query.search}%`,
      });
    }

    switch (sortBy) {
      case MyBlogSortBy.OLDEST:
        qb.orderBy("blog.createdAt", "ASC");
        break;
      case MyBlogSortBy.POPULAR:
        qb.orderBy("blog.totalLikes", "DESC").addOrderBy(
          "blog.createdAt",
          "DESC",
        );
        break;
      case MyBlogSortBy.HIGHEST_RATED:
        qb.orderBy("blog.averageRates", "DESC").addOrderBy(
          "blog.createdAt",
          "DESC",
        );
        break;
      case MyBlogSortBy.MOST_VIEWED:
        qb.orderBy("blog.views", "DESC").addOrderBy("blog.createdAt", "DESC");
        break;
      case MyBlogSortBy.NEWEST:
      default:
        qb.orderBy("blog.createdAt", "DESC");
        break;
    }

    qb.skip((currentPage - 1) * perPage).take(perPage);

    const [items, totalData] = await qb.getManyAndCount();
    const totalPage = Math.ceil(totalData / perPage);

    const data: MyBlogListItem[] = items.map((blog) => ({
      id: blog.id,
      title: blog.title,
      summary: blog.summary ?? null,
      status: blog.status,
      views: blog.views,
      totalLikes: blog.totalLikes,
      averageRates: blog.averageRates,
      images: blog.images ?? null,
      thumbnail: blog.thumbnail ?? null,
      categories:
        blog.blogCategories
          ?.map((bc) => bc.category?.name)
          .filter((name): name is string => Boolean(name)) ?? [],
      createdAt: blog.createdAt,
      updatedAt: blog.updatedAt,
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

  private async ensureUserExists(userId: number): Promise<void> {
    const userExists = await this.usersRepository.exists({
      where: { id: userId },
    });
    if (!userExists) {
      throw new UnauthorizedException("User account not found");
    }
  }
}
