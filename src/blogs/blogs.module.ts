import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { BlogFavorites } from "../database/entities/blog-favorites.entity.js";
import { BlogLikes } from "../database/entities/blog-likes.entity.js";
import { BlogRatings } from "../database/entities/blog-ratings.entity.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import { Users } from "../database/entities/user.entity.js";
import { BlogsController } from "./blogs.controller.js";
import { BlogsService } from "./blogs.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Blogs,
      BlogLikes,
      BlogFavorites,
      BlogRatings,
      Users,
    ]),
    AuthModule,
  ],
  controllers: [BlogsController],
  providers: [BlogsService],
  exports: [BlogsService],
})
export class BlogsModule {}
