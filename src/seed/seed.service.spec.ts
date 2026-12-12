import { describe, expect, it, vi } from "vitest";
import type { DataSource } from "typeorm";
import { SeedService } from "./seed.service.js";

function createMockRepo(existingRecord: Record<string, unknown> | null = null) {
  let idCounter = 1;
  return {
    findOne: vi.fn().mockResolvedValue(existingRecord),
    create: vi.fn((data: Record<string, unknown>) => ({ ...data })),
    save: vi.fn((entity: Record<string, unknown>) =>
      Promise.resolve({ id: idCounter++, ...entity }),
    ),
  };
}

describe("SeedService", () => {
  it("should seed initial categories when database is empty", async () => {
    const repo = createMockRepo(null);
    const dataSource = {
      getRepository: vi.fn().mockReturnValue(repo),
    } as unknown as DataSource;

    const service = new SeedService(dataSource);
    const result = await service.run();

    expect(result).toEqual({ categoriesCreated: 8 });
  });

  it("should skip creating categories when they already exist", async () => {
    const repo = createMockRepo({ id: 1, name: "Technology" });
    const dataSource = {
      getRepository: vi.fn().mockReturnValue(repo),
    } as unknown as DataSource;

    const service = new SeedService(dataSource);
    const result = await service.run();

    expect(result).toEqual({ categoriesCreated: 0 });
    expect(repo.save).not.toHaveBeenCalled();
  });
});
