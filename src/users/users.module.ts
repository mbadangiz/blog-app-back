import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { BlogFavorites } from "../database/entities/blog-favorites.entity.js";
import { BlogLikes } from "../database/entities/blog-likes.entity.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import { Users } from "../database/entities/user.entity.js";
import { UsersController } from "./users.controller.js";
import { UsersService } from "./users.service.js";

@Module({
  imports: [
    TypeOrmModule.forFeature([Users, Blogs, BlogLikes, BlogFavorites]),
    AuthModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
