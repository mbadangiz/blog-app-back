import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { SiteSettings } from "../database/entities/site-settings.entity.js";
import type { UpsertSiteSettingsDto } from "./dto/settings.dto.js";

@Injectable()
export class SettingsService {
  constructor(
    @InjectRepository(SiteSettings)
    private readonly settingsRepository: Repository<SiteSettings>,
  ) {}

  async get(): Promise<SiteSettings | null> {
    const [settings] = await this.settingsRepository.find({
      order: { id: "ASC" },
      take: 1,
    });
    return settings ?? null;
  }

  async upsert(dto: UpsertSiteSettingsDto): Promise<SiteSettings> {
    const existing = await this.get();

    if (existing) {
      this.settingsRepository.merge(existing, {
        siteName: dto.siteName,
        description: dto.description,
        email: dto.email,
        phone: dto.phone,
        workingHours: dto.workingHours,
        instagramUrl: dto.instagramUrl ?? null,
        linkedinUrl: dto.linkedinUrl ?? null,
        telegramUrl: dto.telegramUrl ?? null,
        copyrightText: dto.copyrightText,
      });
      return this.settingsRepository.save(existing);
    }

    const created = this.settingsRepository.create({
      siteName: dto.siteName,
      description: dto.description,
      email: dto.email,
      phone: dto.phone,
      workingHours: dto.workingHours,
      instagramUrl: dto.instagramUrl ?? null,
      linkedinUrl: dto.linkedinUrl ?? null,
      telegramUrl: dto.telegramUrl ?? null,
      copyrightText: dto.copyrightText,
    });

    return this.settingsRepository.save(created);
  }
}
