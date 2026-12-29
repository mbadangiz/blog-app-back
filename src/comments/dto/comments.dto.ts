import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

const normalizeContent = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.replace(/\r\n/g, "\n").trim() : value;

export class CreateCommentDto {
  @ApiProperty({
    example: "مقاله بسیار کاربردی و عالی بود، ممنون از اشتراک‌گذاری!",
    description:
      "Comment text (2 to 500 characters, must contain at least one letter or number)",
    minLength: 2,
    maxLength: 500,
  })
  @Transform(normalizeContent)
  @IsString({ message: "content must be a string" })
  @IsNotEmpty({ message: "content should not be empty" })
  @MinLength(2, { message: "content must be at least 2 characters long" })
  @MaxLength(500, {
    message: "content must be shorter than or equal to 500 characters",
  })
  @Matches(/[\p{L}\p{N}]/u, {
    message: "content must contain at least one letter or number",
  })
  // oxlint-disable-next-line no-control-regex
  @Matches(/^[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F]*$/s, {
    message: "content contains invalid control characters",
  })
  content: string;
}

export class GetCommentsQueryDto {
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
    description: "Number of comments per page (1 to 100)",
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
