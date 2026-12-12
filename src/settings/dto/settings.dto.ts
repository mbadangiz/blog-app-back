import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
} from "class-validator";

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === "string" ? value.trim() : value;

export class UpsertSiteSettingsDto {
  @ApiProperty({
    example: "واژه",
    description: "Site brand name (max 100 characters)",
    maxLength: 100,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  siteName: string;

  @ApiProperty({
    example: "واژه، جایی برای خواندن و دیده‌شدن.",
    description: "Short site tagline or description (max 300 characters)",
    maxLength: 300,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(300)
  description: string;

  @ApiProperty({
    example: "hello@vajeh.example",
    description: "Contact email address",
    maxLength: 100,
  })
  @Transform(trimString)
  @IsEmail()
  @MaxLength(100)
  email: string;

  @ApiProperty({
    example: "021-12345678",
    description: "Contact phone number (max 50 characters)",
    maxLength: 50,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  phone: string;

  @ApiProperty({
    example: "شنبه تا چهارشنبه، ۹ تا ۱۷",
    description: "Support working hours (max 150 characters)",
    maxLength: 150,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  workingHours: string;

  @ApiPropertyOptional({
    example: "https://instagram.com/vajeh",
    description: "Instagram profile URL",
    maxLength: 255,
  })
  @IsOptional()
  @Transform(trimString)
  @IsUrl()
  @MaxLength(255)
  instagramUrl?: string;

  @ApiPropertyOptional({
    example: "https://linkedin.com/company/vajeh",
    description: "LinkedIn profile URL",
    maxLength: 255,
  })
  @IsOptional()
  @Transform(trimString)
  @IsUrl()
  @MaxLength(255)
  linkedinUrl?: string;

  @ApiPropertyOptional({
    example: "https://t.me/vajeh",
    description: "Telegram channel URL",
    maxLength: 255,
  })
  @IsOptional()
  @Transform(trimString)
  @IsUrl()
  @MaxLength(255)
  telegramUrl?: string;

  @ApiProperty({
    example: "با واژه، هر روز یک نگاه تازه. © ۱۴۰۵ واژه",
    description: "Footer copyright text (max 255 characters)",
    maxLength: 255,
  })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  copyrightText: string;
}
