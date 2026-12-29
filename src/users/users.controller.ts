import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import {
  type AuthenticatedRequest,
  JwtAuthGuard,
} from "../auth/guards/jwt-auth.guard.js";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { GetMyBlogsQueryDto } from "./dto/users.dto.js";
import {
  type DashboardStatsResponse,
  type MyBlogListItem,
  type UserProfileResponse,
  UsersService,
} from "./users.service.js";

const UNAUTHORIZED_EXAMPLE = {
  data: null,
  code: 401,
  message: "Missing authentication token",
  success: false,
};

@ApiTags("Users")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("users/me")
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("profile")
  @ApiOperation({
    summary: "Get current user's profile",
    description:
      "Returns the authenticated user's account and profile details resolved from the JWT token subject (sub).",
  })
  @ApiOkResponse({
    description: "User profile retrieved successfully",
    schema: {
      example: {
        data: {
          id: 1,
          username: "alice",
          email: "alice@example.com",
          fname: "آلیس",
          lname: "جانسون",
          fullName: "آلیس جانسون",
          website: "https://alice.dev",
          bio: "مهندس بک‌اند و نویسنده تخصصی NestJS و PostgreSQL",
          avatar: "https://i.pravatar.cc/300?u=alice",
          createdAt: "2026-12-12T10:30:00.000Z",
          updatedAt: "2026-12-12T10:30:00.000Z",
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: { example: UNAUTHORIZED_EXAMPLE },
  })
  getProfile(@Req() req: AuthenticatedRequest): Promise<UserProfileResponse> {
    return this.usersService.getProfile(req.user.sub);
  }

  @Get("dashboard-stats")
  @ApiOperation({
    summary: "Get current user's dashboard stats",
    description:
      "Returns aggregated stats for the authenticated user's dashboard cards: my blogs (total, published, drafts), total views, total likes (with recent 30-day count), and favorites count.",
  })
  @ApiOkResponse({
    description: "Dashboard stats retrieved successfully",
    schema: {
      example: {
        data: {
          myBlogs: {
            total: 12,
            published: 10,
            drafts: 2,
          },
          totalViews: {
            total: 8420,
            recent: 0,
          },
          totalLikes: {
            total: 326,
            recent: 48,
          },
          favorites: {
            total: 8,
          },
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: { example: UNAUTHORIZED_EXAMPLE },
  })
  getDashboardStats(
    @Req() req: AuthenticatedRequest,
  ): Promise<DashboardStatsResponse> {
    return this.usersService.getDashboardStats(req.user.sub);
  }

  @Get("blogs")
  @ApiOperation({
    summary: "List current user's blogs with pagination and sorting",
    description:
      "Returns paginated blog posts authored by the authenticated user (resolved from JWT sub), with optional title search, status filter (published/draft), and sorting.",
  })
  @ApiOkResponse({
    description: "User blogs retrieved successfully",
    schema: {
      example: {
        data: [
          {
            id: "550e8400-e29b-41d4-a716-446655440000",
            title: "Getting Started with NestJS and TypeORM",
            summary: "A practical guide to structuring NestJS modules.",
            status: "published",
            views: 125,
            totalLikes: 84,
            averageRates: 4.9,
            images: null,
            thumbnail: "http://localhost:3000/uploads/cover.png",
            categories: ["Backend", "Technology"],
            createdAt: "2026-12-12T10:30:00.000Z",
            updatedAt: "2026-12-12T10:30:00.000Z",
          },
        ],
        meta: {
          currentPage: 1,
          totalPage: 2,
          perPage: 10,
          totalData: 12,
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
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: { example: UNAUTHORIZED_EXAMPLE },
  })
  getMyBlogs(
    @Req() req: AuthenticatedRequest,
    @Query() query: GetMyBlogsQueryDto,
  ): Promise<PaginatedResult<MyBlogListItem>> {
    return this.usersService.getMyBlogs(req.user.sub, query);
  }
}
