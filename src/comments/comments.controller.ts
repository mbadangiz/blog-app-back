import {
  Body,
  Controller,
  Get,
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
  ApiCreatedResponse,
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
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { type CommentItem, CommentsService } from "./comments.service.js";
import { CreateCommentDto, GetCommentsQueryDto } from "./dto/comments.dto.js";

const SAMPLE_COMMENT = {
  id: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  blogId: "550e8400-e29b-41d4-a716-446655440000",
  content: "مقاله بسیار کاربردی و عالی بود، ممنون از اشتراک‌گذاری!",
  author: {
    id: 1,
    username: "alice",
    name: "آلیس جانسون",
    avatar: "https://i.pravatar.cc/300?u=alice",
  },
  createdAt: "2026-12-12T10:30:00.000Z",
  updatedAt: "2026-12-12T10:30:00.000Z",
};

@ApiTags("Comments")
@Controller("blogs/:blogId/comments")
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Create a comment on a blog post",
    description:
      "Adds a new comment to the specified blog post. Authentication (Bearer token) is required.",
  })
  @ApiParam({
    name: "blogId",
    description: "UUID of the blog post",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @ApiCreatedResponse({
    description: "Comment created successfully",
    schema: {
      example: {
        data: SAMPLE_COMMENT,
        code: 201,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid blog UUID or comment validation failed",
    schema: {
      example: {
        data: null,
        code: 400,
        message:
          "content should not be empty, content must be at least 2 characters long",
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
  create(
    @Param("blogId", ParseUUIDPipe) blogId: string,
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentItem> {
    return this.commentsService.create(blogId, req.user.sub, dto);
  }

  @Get()
  @ApiOperation({
    summary: "List comments for a blog post with pagination",
    description:
      "Returns paginated comments for the specified blog post ordered by newest first. No authentication required.",
  })
  @ApiParam({
    name: "blogId",
    description: "UUID of the blog post",
    example: "550e8400-e29b-41d4-a716-446655440000",
  })
  @ApiOkResponse({
    description: "Comments retrieved successfully",
    schema: {
      example: {
        data: [SAMPLE_COMMENT],
        meta: {
          currentPage: 1,
          totalPage: 3,
          perPage: 10,
          totalData: 25,
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid blog UUID or pagination parameters",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "page must not be less than 1",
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
  findAll(
    @Param("blogId", ParseUUIDPipe) blogId: string,
    @Query() query: GetCommentsQueryDto,
  ): Promise<PaginatedResult<CommentItem>> {
    return this.commentsService.findByBlogId(blogId, query);
  }
}
