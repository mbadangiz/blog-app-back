import { ConflictException, NotFoundException } from "@nestjs/common";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Repository } from "typeorm";
import type { Category } from "../database/entities/category.entity.js";
import { CategoryService } from "./category.service.js";

describe("CategoryService", () => {
  let service: CategoryService;
  let repository: {
    findOne: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    repository = {
      findOne: vi.fn(),
      find: vi.fn(),
      create: vi.fn(),
      save: vi.fn(),
      remove: vi.fn(),
    };
    service = new CategoryService(
      repository as unknown as Repository<Category>,
    );
  });

  describe("create", () => {
    it("should create and return a new category", async () => {
      const created = { id: 1, name: "Technology" } as Category;
      repository.findOne.mockResolvedValue(null);
      repository.create.mockReturnValue(created);
      repository.save.mockResolvedValue(created);

      const result = await service.create({ name: "Technology" });

      expect(repository.findOne).toHaveBeenCalledWith({
        where: { name: "Technology" },
      });
      expect(repository.create).toHaveBeenCalledWith({ name: "Technology" });
      expect(repository.save).toHaveBeenCalledWith(created);
      expect(result).toEqual(created);
    });

    it("should throw ConflictException if category name already exists", async () => {
      repository.findOne.mockResolvedValue({ id: 1, name: "Technology" });

      await expect(service.create({ name: "Technology" })).rejects.toThrow(
        ConflictException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });
  });

  describe("findAll", () => {
    it("should return all categories ordered by id ASC", async () => {
      const categories = [
        { id: 1, name: "Technology" },
        { id: 2, name: "Design" },
      ] as Category[];
      repository.find.mockResolvedValue(categories);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith({ order: { id: "ASC" } });
      expect(result).toEqual(categories);
    });
  });

  describe("findOne", () => {
    it("should return a category by id", async () => {
      const category = { id: 1, name: "Technology" } as Category;
      repository.findOne.mockResolvedValue(category);

      const result = await service.findOne(1);

      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(result).toEqual(category);
    });

    it("should throw NotFoundException when category does not exist", async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
    });
  });

  describe("update", () => {
    it("should update category name when unique", async () => {
      const existing = { id: 1, name: "Technology" } as Category;
      const updated = { id: 1, name: "Engineering" } as Category;
      repository.findOne
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(null);
      repository.save.mockResolvedValue(updated);

      const result = await service.update(1, { name: "Engineering" });

      expect(result).toEqual(updated);
      expect(repository.save).toHaveBeenCalledWith({
        id: 1,
        name: "Engineering",
      });
    });

    it("should skip duplicate check if name is unchanged", async () => {
      const existing = { id: 1, name: "Technology" } as Category;
      repository.findOne.mockResolvedValueOnce(existing);
      repository.save.mockResolvedValue(existing);

      const result = await service.update(1, { name: "Technology" });

      expect(repository.findOne).toHaveBeenCalledTimes(1);
      expect(result).toEqual(existing);
    });

    it("should throw ConflictException when updating to an existing name", async () => {
      const existing = { id: 1, name: "Technology" } as Category;
      const other = { id: 2, name: "Design" } as Category;
      repository.findOne
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(other);

      await expect(service.update(1, { name: "Design" })).rejects.toThrow(
        ConflictException,
      );
      expect(repository.save).not.toHaveBeenCalled();
    });

    it("should throw NotFoundException if category does not exist", async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.update(99, { name: "Design" })).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("remove", () => {
    it("should remove an existing category", async () => {
      const existing = { id: 1, name: "Technology" } as Category;
      repository.findOne.mockResolvedValue(existing);
      repository.remove.mockResolvedValue(existing);

      await service.remove(1);

      expect(repository.remove).toHaveBeenCalledWith(existing);
    });

    it("should throw NotFoundException if category does not exist", async () => {
      repository.findOne.mockResolvedValue(null);

      await expect(service.remove(99)).rejects.toThrow(NotFoundException);
      expect(repository.remove).not.toHaveBeenCalled();
    });
  });
});
