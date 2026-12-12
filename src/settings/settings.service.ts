import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Inject, Injectable } from "@nestjs/common";
import type { Cache } from "cache-manager";
import type { UpsertSiteSettingsDto } from "./dto/settings.dto.js";

export interface SiteSettings {
  siteName: string;
  description: string;
  email: string;
  phone: string;
  workingHours: string;
  instagramUrl: string | null;
  linkedinUrl: string | null;
  telegramUrl: string | null;
  copyrightText: string;
  updatedAt: string;
}

const SETTINGS_CACHE_KEY = "site_settings";
const SETTINGS_FILE_PATH = join(process.cwd(), "storage", "site-settings.json");

@Injectable()
export class SettingsService {
  constructor(@Inject(CACHE_MANAGER) private readonly cacheManager: Cache) {}

  async get(): Promise<SiteSettings | null> {
    const cached =
      await this.cacheManager.get<SiteSettings>(SETTINGS_CACHE_KEY);
    if (cached) {
      return cached;
    }

    const fromDisk = await this.readFromDisk();
    if (fromDisk) {
      await this.cacheManager.set(SETTINGS_CACHE_KEY, fromDisk);
    }

    return fromDisk;
  }

  async upsert(dto: UpsertSiteSettingsDto): Promise<SiteSettings> {
    const settings: SiteSettings = {
      siteName: dto.siteName,
      description: dto.description,
      email: dto.email,
      phone: dto.phone,
      workingHours: dto.workingHours,
      instagramUrl: dto.instagramUrl ?? null,
      linkedinUrl: dto.linkedinUrl ?? null,
      telegramUrl: dto.telegramUrl ?? null,
      copyrightText: dto.copyrightText,
      updatedAt: new Date().toISOString(),
    };

    await this.writeToDisk(settings);
    await this.cacheManager.set(SETTINGS_CACHE_KEY, settings);

    return settings;
  }

  private async readFromDisk(): Promise<SiteSettings | null> {
    try {
      const raw = await readFile(SETTINGS_FILE_PATH, "utf8");
      return JSON.parse(raw) as SiteSettings;
    } catch {
      return null;
    }
  }

  private async writeToDisk(settings: SiteSettings): Promise<void> {
    await mkdir(dirname(SETTINGS_FILE_PATH), { recursive: true });
    await writeFile(
      SETTINGS_FILE_PATH,
      JSON.stringify(settings, null, 2),
      "utf8",
    );
  }
}
