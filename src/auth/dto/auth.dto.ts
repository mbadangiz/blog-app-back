import { Transform } from "class-transformer";
import { IsEmail, IsString, MaxLength, MinLength } from "class-validator";

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

export class RegisterDto {
  @Transform(trimString)
  @IsString()
  @MinLength(3)
  @MaxLength(30)
  username: string;

  @Transform(trimString)
  @IsEmail()
  @MaxLength(60)
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(100)
  password: string;
}

export class LoginDto {
  @Transform(trimString)
  @IsEmail()
  @MaxLength(60)
  email: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  password: string;
}
