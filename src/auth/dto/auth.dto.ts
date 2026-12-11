import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

export class RegisterDto {
  @ApiProperty({
    example: "johndoe",
    description: "Unique username (3 to 30 characters)",
    minLength: 3,
    maxLength: 30,
  })
  @Transform(trimString)
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  username: string;

  @ApiProperty({
    example: "john@example.com",
    description: "Unique valid email address (max 60 characters)",
    maxLength: 60,
  })
  @Transform(trimString)
  @IsEmail()
  @MaxLength(60)
  email: string;

  @ApiProperty({
    example: "StrongPass123!",
    description: "Account password (6 to 100 characters)",
    minLength: 6,
    maxLength: 100,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;
}

export class LoginDto {
  @ApiProperty({
    example: "john@example.com",
    description: "Registered email address or username",
    minLength: 3,
    maxLength: 60,
  })
  @Transform(trimString)
  @IsString()
  @MinLength(3)
  @MaxLength(60)
  usernameOrEmail: string;

  @ApiProperty({
    example: "StrongPass123!",
    description: "Account password",
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  password: string;
}
