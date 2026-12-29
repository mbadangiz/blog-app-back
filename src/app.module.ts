import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller.js";
import { AppService } from "./app.service.js";
import { AuthModule } from "./auth/auth.module.js";
import { BlogsModule } from "./blogs/blogs.module.js";
import { CategoryModule } from "./category/category.module.js";
import { CommentsModule } from "./comments/comments.module.js";
import { CommonModule } from "./common/common.module.js";
import { DatabaseModule } from "./database/database.module.js";
import { FeedbackModule } from "./feedback/feedback.module.js";
import { SeedModule } from "./seed/seed.module.js";
import { SettingsModule } from "./settings/settings.module.js";
import { UploadModule } from "./upload/upload.module.js";
import { UsersModule } from "./users/users.module.js";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    CommonModule,
    DatabaseModule,
    AuthModule,
    BlogsModule,
    CategoryModule,
    CommentsModule,
    FeedbackModule,
    SeedModule,
    SettingsModule,
    UploadModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
