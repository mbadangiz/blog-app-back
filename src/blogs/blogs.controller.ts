import { Controller, Get, Query } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import {
  type BlogListItem,
  BlogsService,
  type TopAuthorItem,
} from "./blogs.service.js";
import { GetBlogsQueryDto, GetTopAuthorsQueryDto } from "./dto/blogs.dto.js";

@ApiTags("Blogs")
@Controller("blogs")
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Get()
  @ApiOperation({
    summary: "List blogs with search, sort, category filter, and pagination",
    description:
      "Returns paginated blog posts with title search, sorting (newest, oldest, popular, highest_rated), and category filtering.",
  })
  @ApiOkResponse({
    description: "Blogs retrieved successfully",
    schema: {
      example: {
        data: [
          {
            id: "550e8400-e29b-41d4-a716-446655440000",
            userId: 1,
            title: "Getting Started with NestJS and TypeORM",
            summary: "A practical guide to structuring NestJS modules.",
            totalLikes: 12,
            averageRates: 4.8,
            images: null,
            thumbnail: null,
            isCurrentUserLiked: false,
            createdAt: "2026-12-12T10:30:00.000Z",
            updatedAt: "2026-12-12T10:30:00.000Z",
            user: {
              id: 1,
              username: "alice",
            },
            categories: ["Backend", "Technology"],
          },
        ],
        meta: {
          currentPage: 1,
          totalPage: 10,
          perPage: 14,
          totalData: 150,
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid query parameters",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "page must not be less than 1",
        success: false,
      },
    },
  })
  findAll(
    @Query() query: GetBlogsQueryDto,
  ): Promise<PaginatedResult<BlogListItem>> {
    return this.blogsService.findAll(query);
  }

  @Get("top-authors")
  @ApiOperation({
    summary: "Get top authors by blog count",
    description:
      "Returns the authors with the most published blogs, limited by the count query parameter.",
  })
  @ApiOkResponse({
    description: "Top authors retrieved successfully",
    schema: {
      example: {
        data: [
          {
            id: 1,
            username: "sara",
            name: "سارا احمدی",
            bio: "نویسنده توسعه فردی",
            avatar: "http://localhost:3000/uploads/avatar.jpg",
            blogCount: 24,
          },
        ],
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid count parameter",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "count must not be less than 1",
        success: false,
      },
    },
  })
  getTopAuthors(
    @Query() query: GetTopAuthorsQueryDto,
  ): Promise<TopAuthorItem[]> {
    return this.blogsService.getTopAuthors(query);
  }
}
