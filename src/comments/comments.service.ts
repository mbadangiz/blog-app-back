import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { Blogs } from "../database/entities/blogs.entity.js";
import { Comment } from "../database/entities/comment.entity.js";
import { Users } from "../database/entities/user.entity.js";
import type {
  CreateCommentDto,
  GetCommentsQueryDto,
} from "./dto/comments.dto.js";

export interface CommentAuthor {
  id: number;
  username: string;
  name: string;
  avatar: string | null;
}

export interface CommentItem {
  id: string;
  blogId: string;
  content: string;
  author: CommentAuthor;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private readonly commentsRepository: Repository<Comment>,
    @InjectRepository(Blogs)
    private readonly blogsRepository: Repository<Blogs>,
    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
  ) {}

  async create(
    blogId: string,
    userId: number,
    dto: CreateCommentDto,
  ): Promise<CommentItem> {
    const blogExists = await this.blogsRepository.exists({
      where: { id: blogId },
    });
    if (!blogExists) {
      throw new NotFoundException(`Blog with id ${blogId} not found`);
    }

    const user = await this.usersRepository
      .createQueryBuilder("user")
      .leftJoin("user.profile", "profile")
      .select(["user.id", "user.username"])
      .addSelect(["profile.fname", "profile.lname", "profile.avatar"])
      .where("user.id = :userId", { userId })
      .getOne();

    if (!user) {
      throw new UnauthorizedException("User account not found");
    }

    const comment = this.commentsRepository.create({
      blogId,
      userId,
      content: dto.content,
    });
    const saved = await this.commentsRepository.save(comment);

    return this.formatComment(saved, user);
  }

  async findByBlogId(
    blogId: string,
    query: GetCommentsQueryDto,
  ): Promise<PaginatedResult<CommentItem>> {
    const blogExists = await this.blogsRepository.exists({
      where: { id: blogId },
    });
    if (!blogExists) {
      throw new NotFoundException(`Blog with id ${blogId} not found`);
    }

    const currentPage = query.page ?? 1;
    const perPage = query.perPage ?? 10;

    const [items, totalData] = await this.commentsRepository
      .createQueryBuilder("comment")
      .innerJoin("comment.user", "user")
      .leftJoin("user.profile", "profile")
      .select([
        "comment.id",
        "comment.blogId",
        "comment.userId",
        "comment.content",
        "comment.createdAt",
        "comment.updatedAt",
      ])
      .addSelect(["user.id", "user.username"])
      .addSelect(["profile.fname", "profile.lname", "profile.avatar"])
      .where("comment.blogId = :blogId", { blogId })
      .orderBy("comment.createdAt", "DESC")
      .addOrderBy("comment.id", "DESC")
      .skip((currentPage - 1) * perPage)
      .take(perPage)
      .getManyAndCount();

    const totalPage = Math.ceil(totalData / perPage);

    return {
      data: items.map((item) => this.formatComment(item, item.user)),
      meta: {
        currentPage,
        totalPage,
        perPage,
        totalData,
      },
    };
  }

  private formatComment(comment: Comment, user: Users): CommentItem {
    const fullName = [user.profile?.fname, user.profile?.lname]
      .filter(Boolean)
      .join(" ")
      .trim();

    return {
      id: comment.id,
      blogId: comment.blogId,
      content: comment.content,
      author: {
        id: user.id,
        username: user.username,
        name: fullName || user.username,
        avatar: user.profile?.avatar ?? null,
      },
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }
}
