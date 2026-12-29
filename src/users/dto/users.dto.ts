import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { BlogStatus } from "../../database/entities/blogs.entity.js";

export enum MyBlogSortBy {
  NEWEST = "newest",
  OLDEST = "oldest",
  POPULAR = "popular",
  HIGHEST_RATED = "highest_rated",
  MOST_VIEWED = "most_viewed",
}

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

export class GetMyBlogsQueryDto {
  @ApiPropertyOptional({
    example: 1,
    description: "Page number (starts at 1)",
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({
    example: 10,
    description: "Number of items per page (1 to 100)",
    default: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perPage?: number = 10;

  @ApiPropertyOptional({
    example: "NestJS",
    description: "Search user's blogs by title (case-insensitive)",
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: BlogStatus,
    description: "Filter user's blogs by status (published or draft)",
  })
  @IsOptional()
  @IsEnum(BlogStatus)
  status?: BlogStatus;

  @ApiPropertyOptional({
    enum: MyBlogSortBy,
    default: MyBlogSortBy.NEWEST,
    description:
      "Sort order: newest, oldest, popular (most likes), highest_rated, or most_viewed",
  })
  @IsOptional()
  @IsEnum(MyBlogSortBy)
  sortBy?: MyBlogSortBy = MyBlogSortBy.NEWEST;
}
