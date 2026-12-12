import { ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export enum BlogSortBy {
  NEWEST = "newest",
  OLDEST = "oldest",
  POPULAR = "popular",
  HIGHEST_RATED = "highest_rated",
}

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

export class GetBlogsQueryDto {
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
    example: 14,
    description: "Number of items per page (1 to 100)",
    default: 14,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  perPage?: number = 14;

  @ApiPropertyOptional({
    example: "NestJS",
    description: "Search blogs by title (case-insensitive)",
  })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({
    enum: BlogSortBy,
    default: BlogSortBy.NEWEST,
    description:
      "Sort order: newest, oldest, popular (most likes), or highest_rated",
  })
  @IsOptional()
  @IsEnum(BlogSortBy)
  sortBy?: BlogSortBy = BlogSortBy.NEWEST;

  @ApiPropertyOptional({
    example: 1,
    description: "Filter blogs by category ID",
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;
}
