import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import type { PaginatedResult } from "../common/interfaces/api-response.interface.js";
import { Category } from "../database/entities/category.entity.js";
import type {
  CreateCategoryDto,
  GetCategoriesQueryDto,
  UpdateCategoryDto,
} from "./dto/category.dto.js";

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    const existing = await this.categoryRepository.findOne({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException("Category name already exists");
    }

    const category = this.categoryRepository.create({
      name: dto.name,
    });

    return this.categoryRepository.save(category);
  }

  async findAll(
    query: GetCategoriesQueryDto = {},
  ): Promise<Category[] | PaginatedResult<Category>> {
    if (!query.paginate) {
      return this.categoryRepository.find({
        order: { id: "ASC" },
      });
    }

    const currentPage = query.page ?? 1;
    const perPage = query.perPage ?? 10;

    const [data, totalData] = await this.categoryRepository.findAndCount({
      order: { id: "ASC" },
      skip: (currentPage - 1) * perPage,
      take: perPage,
    });

    const totalPage = Math.ceil(totalData / perPage);

    return {
      data,
      meta: {
        currentPage,
        totalPage,
        perPage,
        totalData,
      },
    };
  }

  async findOne(id: number): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with id ${id} not found`);
    }

    return category;
  }

  async update(id: number, dto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);

    if (dto.name !== undefined && dto.name !== category.name) {
      const existing = await this.categoryRepository.findOne({
        where: { name: dto.name },
      });

      if (existing) {
        throw new ConflictException("Category name already exists");
      }

      category.name = dto.name;
    }

    return this.categoryRepository.save(category);
  }

  async remove(id: number): Promise<void> {
    const category = await this.findOne(id);
    await this.categoryRepository.remove(category);
  }
}
