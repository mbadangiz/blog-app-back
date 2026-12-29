import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import { Comment } from "../database/entities/comment.entity.js";
import { Users } from "../database/entities/user.entity.js";
import { CommentsController } from "./comments.controller.js";
import { CommentsService } from "./comments.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([Comment, Blogs, Users]), AuthModule],
  controllers: [CommentsController],
  providers: [CommentsService],
  exports: [CommentsService],
})
export class CommentsModule {}
