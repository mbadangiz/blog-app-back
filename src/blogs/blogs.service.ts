import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, In, Repository } from "typeorm";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { BlogFavorites } from "../database/entities/blog-favorites.entity.js";
import { BlogLikes } from "../database/entities/blog-likes.entity.js";
import { BlogRatings } from "../database/entities/blog-ratings.entity.js";
import { Blogs, BlogStatus } from "../database/entities/blogs.entity.js";
import { Users } from "../database/entities/user.entity.js";
import {
  BlogSortBy,
  type GetBlogsQueryDto,
  type GetTopAuthorsQueryDto,
  type RateBlogDto,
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

export interface BlogDetailItem {
  id: string;
  title: string;
  image: string | null;
  content: string;
  summary: string | null;
  author: {
    name: string;
    avatar: string | null;
    bio: string | null;
  };
  createdAt: Date;
  view: number;
  likes: number;
  rate: number;
  isCurrentUserLiked: boolean;
  isInCurrentUserFavs: boolean;
  currentUserRate: number | null;
  categories: string[];
  relatedBlogs: BlogListItem[];
}

export interface ToggleLikeResult {
  blogId: string;
  isLiked: boolean;
  totalLikes: number;
}

export interface ToggleFavoriteResult {
  blogId: string;
  isInFavs: boolean;
}

export interface RateBlogResult {
  blogId: string;
  userRate: number;
  averageRates: number;
  totalRatings: number;
}

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(Blogs)
    private readonly blogsRepository: Repository<Blogs>,
    @InjectRepository(BlogLikes)
    private readonly blogLikesRepository: Repository<BlogLikes>,
    @InjectRepository(BlogFavorites)
    private readonly blogFavoritesRepository: Repository<BlogFavorites>,
    @InjectRepository(BlogRatings)
    private readonly blogRatingsRepository: Repository<BlogRatings>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(
    query: GetBlogsQueryDto,
    currentUserId?: number,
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
      .addSelect(["user.id", "user.username"])
      .where("blog.status = :status", { status: BlogStatus.PUBLISHED });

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

    const likedBlogIds = await this.getLikedBlogIds(
      items.map((blog) => blog.id),
      currentUserId,
    );

    const data: BlogListItem[] = items.map((blog) => ({
      id: blog.id,
      userId: blog.userId,
      title: blog.title,
      summary: blog.summary ?? null,
      totalLikes: blog.totalLikes,
      averageRates: blog.averageRates,
      images: blog.images ?? null,
      thumbnail: blog.thumbnail ?? null,
      isCurrentUserLiked: likedBlogIds.has(blog.id),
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

  async findOne(id: string, currentUserId?: number): Promise<BlogDetailItem> {
    const blog = await this.blogsRepository
      .createQueryBuilder("blog")
      .leftJoinAndSelect("blog.blogCategories", "blogCategory")
      .leftJoinAndSelect("blogCategory.category", "category")
      .leftJoin("blog.user", "user")
      .addSelect(["user.id", "user.username"])
      .leftJoin("user.profile", "profile")
      .addSelect(["profile.fname", "profile.lname", "profile.avatar", "profile.bio"])
      .where("blog.id = :id", { id })
      .getOne();

    if (!blog) {
      throw new NotFoundException(`Blog with id ${id} not found`);
    }

    await this.blogsRepository.increment({ id }, "views", 1);

    const [isCurrentUserLiked, isInCurrentUserFavs, userRating] =
      currentUserId !== undefined
        ? await Promise.all([
            this.blogLikesRepository.exists({
              where: { blogId: id, userId: currentUserId },
            }),
            this.blogFavoritesRepository.exists({
              where: { blogId: id, userId: currentUserId },
            }),
            this.blogRatingsRepository.findOne({
              where: { blogId: id, userId: currentUserId },
              select: { rate: true },
            }),
          ])
        : [false, false, null];

    const categoryIds =
      blog.blogCategories
        ?.map((bc) => bc.categoryId)
        .filter((catId): catId is number => typeof catId === "number") ?? [];

    const categories =
      blog.blogCategories
        ?.map((bc) => bc.category?.name)
        .filter((name): name is string => Boolean(name)) ?? [];

    let relatedBlogs: BlogListItem[] = [];
    if (categoryIds.length > 0) {
      const relatedItems = await this.blogsRepository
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
        .innerJoin(
          "blog.blogCategories",
          "filterCategory",
          "filterCategory.categoryId IN (:...categoryIds)",
          { categoryIds },
        )
        .leftJoin("blog.blogCategories", "blogCategory")
        .leftJoin("blogCategory.category", "category")
        .addSelect(["blogCategory.id", "category.id", "category.name"])
        .leftJoin("blog.user", "user")
        .addSelect(["user.id", "user.username"])
        .where("blog.id != :id", { id })
        .orderBy("blog.createdAt", "DESC")
        .take(4)
        .getMany();

      const relatedLikedIds = await this.getLikedBlogIds(
        relatedItems.map((item) => item.id),
        currentUserId,
      );

      relatedBlogs = relatedItems.map((item) => ({
        id: item.id,
        userId: item.userId,
        title: item.title,
        summary: item.summary ?? null,
        totalLikes: item.totalLikes,
        averageRates: item.averageRates,
        images: item.images ?? null,
        thumbnail: item.thumbnail ?? null,
        isCurrentUserLiked: relatedLikedIds.has(item.id),
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        user: item.user
          ? {
              id: item.user.id,
              username: item.user.username,
            }
          : null,
        categories:
          item.blogCategories
            ?.map((bc) => bc.category?.name)
            .filter((name): name is string => Boolean(name)) ?? [],
      }));
    }

    const fullName = [blog.user?.profile?.fname, blog.user?.profile?.lname]
      .filter(Boolean)
      .join(" ")
      .trim();

    return {
      id: blog.id,
      title: blog.title,
      image: blog.thumbnail ?? blog.images ?? null,
      content: blog.content,
      summary: blog.summary ?? null,
      author: {
        name: fullName || blog.user?.username || "",
        avatar: blog.user?.profile?.avatar ?? null,
        bio: blog.user?.profile?.bio ?? null,
      },
      createdAt: blog.createdAt,
      view: blog.views + 1,
      likes: blog.totalLikes,
      rate: blog.averageRates,
      isCurrentUserLiked,
      isInCurrentUserFavs,
      currentUserRate: userRating?.rate ?? null,
      categories,
      relatedBlogs,
    };
  }

  async toggleLike(blogId: string, userId: number): Promise<ToggleLikeResult> {
    return this.dataSource.transaction(async (manager) => {
      const blog = await manager.findOne(Blogs, {
        where: { id: blogId },
        lock: { mode: "pessimistic_write" },
      });
      if (!blog) {
        throw new NotFoundException(`Blog with id ${blogId} not found`);
      }

      const userExists = await manager.exists(Users, {
        where: { id: userId },
      });
      if (!userExists) {
        throw new UnauthorizedException("User account not found");
      }

      const existing = await manager.findOne(BlogLikes, {
        where: { blogId, userId },
      });

      if (existing) {
        await manager.delete(BlogLikes, { id: existing.id });
        const totalLikes = Math.max(0, blog.totalLikes - 1);
        await manager.update(Blogs, { id: blogId }, { totalLikes });
        return { blogId, isLiked: false, totalLikes };
      }

      const like = manager.create(BlogLikes, { blogId, userId });
      await manager.save(BlogLikes, like);
      const totalLikes = blog.totalLikes + 1;
      await manager.update(Blogs, { id: blogId }, { totalLikes });
      return { blogId, isLiked: true, totalLikes };
    });
  }

  async toggleFavorite(
    blogId: string,
    userId: number,
  ): Promise<ToggleFavoriteResult> {
    return this.dataSource.transaction(async (manager) => {
      const blog = await manager.findOne(Blogs, {
        where: { id: blogId },
        lock: { mode: "pessimistic_write" },
      });
      if (!blog) {
        throw new NotFoundException(`Blog with id ${blogId} not found`);
      }

      const userExists = await manager.exists(Users, {
        where: { id: userId },
      });
      if (!userExists) {
        throw new UnauthorizedException("User account not found");
      }

      const existing = await manager.findOne(BlogFavorites, {
        where: { blogId, userId },
      });

      if (existing) {
        await manager.delete(BlogFavorites, { id: existing.id });
        return { blogId, isInFavs: false };
      }

      const favorite = manager.create(BlogFavorites, { blogId, userId });
      await manager.save(BlogFavorites, favorite);
      return { blogId, isInFavs: true };
    });
  }

  async rateBlog(
    blogId: string,
    userId: number,
    dto: RateBlogDto,
  ): Promise<RateBlogResult> {
    return this.dataSource.transaction(async (manager) => {
      const blog = await manager.findOne(Blogs, {
        where: { id: blogId },
        lock: { mode: "pessimistic_write" },
      });
      if (!blog) {
        throw new NotFoundException(`Blog with id ${blogId} not found`);
      }

      const userExists = await manager.exists(Users, {
        where: { id: userId },
      });
      if (!userExists) {
        throw new UnauthorizedException("User account not found");
      }

      const existing = await manager.findOne(BlogRatings, {
        where: { blogId, userId },
      });

      if (existing) {
        await manager.update(
          BlogRatings,
          { id: existing.id },
          { rate: dto.rate },
        );
      } else {
        const rating = manager.create(BlogRatings, {
          blogId,
          userId,
          rate: dto.rate,
        });
        await manager.save(BlogRatings, rating);
      }

      const rawStats = await manager
        .createQueryBuilder(BlogRatings, "rating")
        .select("AVG(rating.rate)", "avg")
        .addSelect("COUNT(rating.id)", "count")
        .where("rating.blogId = :blogId", { blogId })
        .getRawOne<{ avg: string | null; count: string }>();

      const totalRatings = Number(rawStats?.count ?? 0);
      const averageRates =
        totalRatings > 0
          ? Math.round(Number(rawStats?.avg ?? 0) * 10) / 10
          : 0;

      await manager.update(Blogs, { id: blogId }, { averageRates });

      return {
        blogId,
        userRate: dto.rate,
        averageRates,
        totalRatings,
      };
    });
  }

  private async getLikedBlogIds(
    blogIds: string[],
    currentUserId?: number,
  ): Promise<Set<string>> {
    if (currentUserId === undefined || blogIds.length === 0) {
      return new Set();
    }

    const likes = await this.blogLikesRepository.find({
      where: {
        blogId: In(blogIds),
        userId: currentUserId,
      },
      select: { blogId: true },
    });

    return new Set(likes.map((like) => like.blogId));
  }
}
