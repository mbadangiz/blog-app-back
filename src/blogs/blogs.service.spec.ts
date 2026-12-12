import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Repository } from "typeorm";
import type { Blogs } from "../database/entities/blogs.entity.js";
import { BlogsService } from "./blogs.service.js";
import { BlogSortBy } from "./dto/blogs.dto.js";

describe("BlogsService", () => {
  let service: BlogsService;
  let qb: {
    select: ReturnType<typeof vi.fn>;
    leftJoin: ReturnType<typeof vi.fn>;
    addSelect: ReturnType<typeof vi.fn>;
    andWhere: ReturnType<typeof vi.fn>;
    innerJoin: ReturnType<typeof vi.fn>;
    orderBy: ReturnType<typeof vi.fn>;
    addOrderBy: ReturnType<typeof vi.fn>;
    skip: ReturnType<typeof vi.fn>;
    take: ReturnType<typeof vi.fn>;
    getManyAndCount: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    qb = {
      select: vi.fn().mockReturnThis(),
      leftJoin: vi.fn().mockReturnThis(),
      addSelect: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      innerJoin: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      addOrderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
    };

    const repository = {
      createQueryBuilder: vi.fn().mockReturnValue(qb),
    } as unknown as Repository<Blogs>;

    service = new BlogsService(repository);
  });

  it("should omit content, map category names, and apply default pagination", async () => {
    const now = new Date();
    const items = [
      {
        id: "1",
        userId: 1,
        title: "Post 1",
        summary: "Summary 1",
        totalLikes: 5,
        averageRates: 4.5,
        images: null,
        thumbnail: null,
        isCurrentUserLiked: false,
        createdAt: now,
        updatedAt: now,
        user: { id: 1, username: "alice" },
        blogCategories: [
          { category: { id: 1, name: "Backend" } },
          { category: { id: 2, name: "Technology" } },
        ],
      },
    ] as unknown as Blogs[];
    qb.getManyAndCount.mockResolvedValue([items, 150]);

    const result = await service.findAll({});

    expect(qb.orderBy).toHaveBeenCalledWith("blog.createdAt", "DESC");
    expect(qb.skip).toHaveBeenCalledWith(0);
    expect(qb.take).toHaveBeenCalledWith(14);
    expect(result).toEqual({
      data: [
        {
          id: "1",
          userId: 1,
          title: "Post 1",
          summary: "Summary 1",
          totalLikes: 5,
          averageRates: 4.5,
          images: null,
          thumbnail: null,
          isCurrentUserLiked: false,
          createdAt: now,
          updatedAt: now,
          user: { id: 1, username: "alice" },
          categories: ["Backend", "Technology"],
        },
      ],
      meta: {
        currentPage: 1,
        totalPage: 11,
        perPage: 14,
        totalData: 150,
      },
    });
  });

  it("should filter by title search and categoryId", async () => {
    qb.getManyAndCount.mockResolvedValue([[], 0]);

    await service.findAll({
      search: "NestJS",
      categoryId: 3,
      page: 2,
      perPage: 10,
    });

    expect(qb.andWhere).toHaveBeenCalledWith("blog.title ILIKE :search", {
      search: "%NestJS%",
    });
    expect(qb.innerJoin).toHaveBeenCalledWith(
      "blog.blogCategories",
      "filterCategory",
      "filterCategory.categoryId = :categoryId",
      { categoryId: 3 },
    );
    expect(qb.skip).toHaveBeenCalledWith(10);
    expect(qb.take).toHaveBeenCalledWith(10);
  });

  it("should support oldest, popular, and highest_rated sorting", async () => {
    await service.findAll({ sortBy: BlogSortBy.OLDEST });
    expect(qb.orderBy).toHaveBeenCalledWith("blog.createdAt", "ASC");

    await service.findAll({ sortBy: BlogSortBy.POPULAR });
    expect(qb.orderBy).toHaveBeenCalledWith("blog.totalLikes", "DESC");
    expect(qb.addOrderBy).toHaveBeenCalledWith("blog.createdAt", "DESC");

    await service.findAll({ sortBy: BlogSortBy.HIGHEST_RATED });
    expect(qb.orderBy).toHaveBeenCalledWith("blog.averageRates", "DESC");
    expect(qb.addOrderBy).toHaveBeenCalledWith("blog.createdAt", "DESC");
  });
});
