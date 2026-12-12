import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

export class CreateFeedbackDto {
  @ApiProperty({
    example: "Ali Rezaei",
    description: "Sender full name (2 to 100 characters)",
    minLength: 2,
    maxLength: 100,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(100)
  fullName: string;

  @ApiProperty({
    example: "ali@example.com",
    description: "Sender email address",
    maxLength: 100,
  })
  @Transform(trimString)
  @IsEmail()
  @MaxLength(100)
  email: string;

  @ApiProperty({
    example: "Suggestion for dark mode",
    description: "Feedback subject (2 to 150 characters)",
    minLength: 2,
    maxLength: 150,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(150)
  subject: string;

  @ApiProperty({
    example: "It would be great to have a dark mode toggle in the blog.",
    description: "Feedback message content (5 to 2000 characters)",
    minLength: 5,
    maxLength: 2000,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  @MaxLength(2000)
  message: string;
}
