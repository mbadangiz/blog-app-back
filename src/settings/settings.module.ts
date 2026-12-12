import { CacheModule } from "@nestjs/cache-manager";
import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module.js";
import { SettingsController } from "./settings.controller.js";
import { SettingsService } from "./settings.service.js";

@Module({
  imports: [CacheModule.register({ ttl: 0 }), AuthModule],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {}
