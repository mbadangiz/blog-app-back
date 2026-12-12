import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import type { SiteSettings } from "../database/entities/site-settings.entity.js";
import { UpsertSiteSettingsDto } from "./dto/settings.dto.js";
import { SettingsService } from "./settings.service.js";

const SAMPLE_SETTINGS = {
  id: 1,
  siteName: "واژه",
  description: "واژه، جایی برای خواندن و دیده‌شدن.",
  email: "hello@vajeh.example",
  phone: "021-12345678",
  workingHours: "شنبه تا چهارشنبه، ۹ تا ۱۷",
  instagramUrl: "https://instagram.com/vajeh",
  linkedinUrl: "https://linkedin.com/company/vajeh",
  telegramUrl: "https://t.me/vajeh",
  copyrightText: "با واژه، هر روز یک نگاه تازه. © ۱۴۰۵ واژه",
  createdAt: "2026-12-12T10:30:00.000Z",
  updatedAt: "2026-12-12T10:30:00.000Z",
};

@ApiTags("Settings")
@Controller("settings")
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  @Get()
  @ApiOperation({
    summary: "Get site settings",
    description:
      "Returns the current site settings (brand info, contact details, social links, and copyright).",
  })
  @ApiOkResponse({
    description: "Site settings retrieved successfully",
    schema: {
      example: {
        data: SAMPLE_SETTINGS,
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  get(): Promise<SiteSettings | null> {
    return this.settingsService.get();
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: "Create or update site settings",
    description:
      "Saves the site settings (creates on first call, updates existing record on subsequent calls).",
  })
  @ApiOkResponse({
    description: "Site settings saved successfully",
    schema: {
      example: {
        data: SAMPLE_SETTINGS,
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
        message: "email must be an email, siteName should not be empty",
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
  upsert(@Body() dto: UpsertSiteSettingsDto): Promise<SiteSettings> {
    return this.settingsService.upsert(dto);
  }
}
