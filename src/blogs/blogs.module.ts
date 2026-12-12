import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Blogs } from "../database/entities/blogs.entity.js";
import { BlogsController } from "./blogs.controller.js";
import { BlogsService } from "./blogs.service.js";

@Module({
  imports: [TypeOrmModule.forFeature([Blogs])],
  controllers: [BlogsController],
  providers: [BlogsService],
  exports: [BlogsService],
})
export class BlogsModule {}
