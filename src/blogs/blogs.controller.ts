import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from "../auth/guards/jwt-auth.guard.js";
import {
  OptionalJwtAuthGuard,
  type OptionalAuthenticatedRequest,
} from "../auth/guards/optional-jwt-auth.guard.js";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import {
  type BlogDetailItem,
  type BlogListItem,
  BlogsService,
  type RateBlogResult,
  type ToggleFavoriteResult,
  type ToggleLikeResult,
  type TopAuthorItem,
} from "./blogs.service.js";
import {
  GetBlogsQueryDto,
  GetTopAuthorsQueryDto,
  RateBlogDto,
} from "./dto/blogs.dto.js";

@ApiTags("Blogs")
@Controller("blogs")
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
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
    @Req() req: OptionalAuthenticatedRequest,
  ): Promise<PaginatedResult<BlogListItem>> {
    return this.blogsService.findAll(query, req.user?.sub);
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

  @Get(":id")
  @UseGuards(OptionalJwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Get blog details by ID",
    description:
      "Returns full blog details including author info, view count, likes, rating, current user favorite status, and up to 4 related blogs by category.",
  })
  @ApiOkResponse({
    description: "Blog details retrieved successfully",
    schema: {
      example: {
        data: {
          id: "550e8400-e29b-41d4-a716-446655440000",
          title: "Getting Started with NestJS and TypeORM",
          image: "http://localhost:3000/uploads/cover.png",
          content: "NestJS provides a modular architecture...",
          summary: "A practical guide to structuring NestJS modules.",
          author: {
            name: "آلیس جانسون",
            avatar: "https://i.pravatar.cc/300?u=alice",
            bio: "مهندس بک‌اند و نویسنده تخصصی NestJS و PostgreSQL",
          },
          createdAt: "2026-12-12T10:30:00.000Z",
          view: 125,
          likes: 84,
          rate: 4.9,
          isCurrentUserLiked: false,
          isInCurrentUserFavs: false,
          currentUserRate: null,
          categories: ["Backend", "Technology"],
          relatedBlogs: [],
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid UUID format",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "Validation failed (uuid is expected)",
        success: false,
      },
    },
  })
  @ApiNotFoundResponse({
    description: "Blog not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Blog with id 550e8400-e29b-41d4-a716-446655440000 not found",
        success: false,
      },
    },
  })
  findOne(
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: OptionalAuthenticatedRequest,
  ): Promise<BlogDetailItem> {
    return this.blogsService.findOne(id, req.user?.sub);
  }

  @Post(":id/like")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Toggle like on a blog post",
    description:
      "Likes or unlikes the specified blog post for the authenticated user and updates the blog's totalLikes count atomically.",
  })
  @ApiParam({
    name: "id",
    description: "UUID of the blog post",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @ApiOkResponse({
    description: "Blog like status updated successfully",
    schema: {
      example: {
        data: {
          blogId: "550e8400-e29b-41d4-a716-446655440000",
          isLiked: true,
          totalLikes: 85,
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid UUID format",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "Validation failed (uuid is expected)",
        success: false,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: {
      example: {
        data: null,
        code: 401,
        message: "Missing authentication token",
        success: false,
      },
    },
  })
  @ApiNotFoundResponse({
    description: "Blog not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Blog with id 550e8400-e29b-41d4-a716-446655440000 not found",
        success: false,
      },
    },
  })
  toggleLike(
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<ToggleLikeResult> {
    return this.blogsService.toggleLike(id, req.user.sub);
  }

  @Post(":id/favorite")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Toggle favorite (bookmark) on a blog post",
    description:
      "Adds or removes the specified blog post from the authenticated user's favorites.",
  })
  @ApiParam({
    name: "id",
    description: "UUID of the blog post",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @ApiOkResponse({
    description: "Blog favorite status updated successfully",
    schema: {
      example: {
        data: {
          blogId: "550e8400-e29b-41d4-a716-446655440000",
          isInFavs: true,
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid UUID format",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "Validation failed (uuid is expected)",
        success: false,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: {
      example: {
        data: null,
        code: 401,
        message: "Missing authentication token",
        success: false,
      },
    },
  })
  @ApiNotFoundResponse({
    description: "Blog not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Blog with id 550e8400-e29b-41d4-a716-446655440000 not found",
        success: false,
      },
    },
  })
  toggleFavorite(
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<ToggleFavoriteResult> {
    return this.blogsService.toggleFavorite(id, req.user.sub);
  }

  @Post(":id/rate")
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Rate a blog post",
    description:
      "Creates or updates the authenticated user's rating (1 to 5) for the specified blog post and recalculates its averageRates.",
  })
  @ApiParam({
    name: "id",
    description: "UUID of the blog post",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @ApiOkResponse({
    description: "Blog rating saved and average rate updated",
    schema: {
      example: {
        data: {
          blogId: "550e8400-e29b-41d4-a716-446655440000",
          userRate: 5,
          averageRates: 4.5,
          totalRatings: 2,
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid blog UUID or rating value",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "rate must not be greater than 5",
        success: false,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: {
      example: {
        data: null,
        code: 401,
        message: "Missing authentication token",
        success: false,
      },
    },
  })
  @ApiNotFoundResponse({
    description: "Blog not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Blog with id 550e8400-e29b-41d4-a716-446655440000 not found",
        success: false,
      },
    },
  })
  rateBlog(
    @Param("id", ParseUUIDPipe) id: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: RateBlogDto,
  ): Promise<RateBlogResult> {
    return this.blogsService.rateBlog(id, req.user.sub, dto);
  }
}
