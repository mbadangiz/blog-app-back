import { ApiProperty, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsNotEmpty, IsString, MaxLength, MinLength } from "class-validator";

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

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
