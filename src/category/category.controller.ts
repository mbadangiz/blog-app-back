import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import type { Category } from "../database/entities/category.entity.js";
import { CategoryService } from "./category.service.js";
import { CreateCategoryDto, UpdateCategoryDto } from "./dto/category.dto.js";

@ApiTags("Categories")
@Controller("categories")
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Create a new category",
    description: "Creates a new unique blog category.",
  })
  @ApiCreatedResponse({
    description: "Category created successfully",
    schema: {
      example: {
        data: { id: 1, name: "Technology" },
        code: 201,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Validation failed",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "name should not be empty",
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
  @ApiConflictResponse({
    description: "Category name already exists",
    schema: {
      example: {
        data: null,
        code: 409,
        message: "Category name already exists",
        success: false,
      },
    },
  })
  create(@Body() dto: CreateCategoryDto): Promise<Category> {
    return this.categoryService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: "Get all categories",
    description: "Returns a list of all blog categories ordered by id.",
  })
  @ApiOkResponse({
    description: "Categories retrieved successfully",
    schema: {
      example: {
        data: [
          { id: 1, name: "Technology" },
          { id: 2, name: "Design" },
        ],
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  findAll(): Promise<Category[]> {
    return this.categoryService.findAll();
  }

  @Get(":id")
  @ApiOperation({
    summary: "Get a category by ID",
    description: "Returns a single blog category by its numeric ID.",
  })
  @ApiOkResponse({
    description: "Category retrieved successfully",
    schema: {
      example: {
        data: { id: 1, name: "Technology" },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid numeric ID",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "Validation failed (numeric string is expected)",
        success: false,
      },
    },
  })
  @ApiNotFoundResponse({
    description: "Category not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Category with id 1 not found",
        success: false,
      },
    },
  })
  findOne(@Param("id", ParseIntPipe) id: number): Promise<Category> {
    return this.categoryService.findOne(id);
  }

  @Patch(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Update a category",
    description: "Updates an existing blog category by its numeric ID.",
  })
  @ApiOkResponse({
    description: "Category updated successfully",
    schema: {
      example: {
        data: { id: 1, name: "Engineering" },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Validation failed",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "name must be shorter than or equal to 20 characters",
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
    description: "Category not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Category with id 1 not found",
        success: false,
      },
    },
  })
  @ApiConflictResponse({
    description: "Category name already exists",
    schema: {
      example: {
        data: null,
        code: 409,
        message: "Category name already exists",
        success: false,
      },
    },
  })
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() dto: UpdateCategoryDto,
  ): Promise<Category> {
    return this.categoryService.update(id, dto);
  }

  @Delete(":id")
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Delete a category",
    description: "Deletes an existing blog category by its numeric ID.",
  })
  @ApiOkResponse({
    description: "Category deleted successfully",
    schema: {
      example: {
        data: null,
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Invalid numeric ID",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "Validation failed (numeric string is expected)",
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
    description: "Category not found",
    schema: {
      example: {
        data: null,
        code: 404,
        message: "Category with id 1 not found",
        success: false,
      },
    },
  })
  remove(@Param("id", ParseIntPipe) id: number): Promise<void> {
    return this.categoryService.remove(id);
  }
}
