import { Injectable } from "@nestjs/common";
import { DataSource } from "typeorm";
import { Category } from "../database/entities/category.entity.js";

export interface SeedResult {
  categoriesCreated: number;
}

const SEED_CATEGORIES = [
  "Technology",
  "Design",
  "Backend",
  "Frontend",
  "DevOps",
  "AI & ML",
  "Productivity",
  "Career",
];

export async function seedDatabase(dataSource: DataSource): Promise<SeedResult> {
  const categoryRepo = dataSource.getRepository(Category);
  let categoriesCreated = 0;

  for (const name of SEED_CATEGORIES) {
    const existing = await categoryRepo.findOne({ where: { name } });
    if (!existing) {
      await categoryRepo.save(categoryRepo.create({ name }));
      categoriesCreated += 1;
    }
  }

  return { categoriesCreated };
}

@Injectable()
export class SeedService {
  constructor(private readonly dataSource: DataSource) {}

  async run(): Promise<SeedResult> {
    return seedDatabase(this.dataSource);
  }
}
