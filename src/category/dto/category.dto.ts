import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

const parseBoolean = ({ value }: { value: unknown }): unknown => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "1") return true;
    if (normalized === "false" || normalized === "0") return false;
  }
  return value;
};

export class GetCategoriesQueryDto {
  @ApiPropertyOptional({
    example: false,
    description:
      "Enable pagination. Disabled by default (returns all categories when false).",
    default: false,
  })
  @IsOptional()
  @Transform(parseBoolean)
  @IsBoolean()
  paginate?: boolean = false;

  @ApiPropertyOptional({
    example: 1,
    description: "Page number when pagination is enabled (starts at 1)",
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
    description: "Number of items per page when pagination is enabled (1 to 100)",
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
}

export class CreateCategoryDto {
  @ApiProperty({
    example: "Technology",
    description: "Unique category name (1 to 20 characters)",
    minLength: 1,
    maxLength: 20,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(20)
  name: string;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
