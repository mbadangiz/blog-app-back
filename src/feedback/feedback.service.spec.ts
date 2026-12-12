import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Repository } from "typeorm";
import type { Feedback } from "../database/entities/feedback.entity.js";
import { FeedbackService } from "./feedback.service.js";

describe("FeedbackService", () => {
  let service: FeedbackService;
  let repository: {
    create: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    find: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    repository = {
      create: vi.fn(),
      save: vi.fn(),
      find: vi.fn(),
    };
    service = new FeedbackService(
      repository as unknown as Repository<Feedback>,
    );
  });

  describe("create", () => {
    it("should create and save a feedback entry", async () => {
      const dto = {
        fullName: "Ali Rezaei",
        email: "ali@example.com",
        subject: "Suggestion for dark mode",
        message: "It would be great to have a dark mode toggle.",
      };
      const saved = {
        id: "550e8400-e29b-41d4-a716-446655440000",
        ...dto,
        createdAt: new Date(),
      } as Feedback;

      repository.create.mockReturnValue(saved);
      repository.save.mockResolvedValue(saved);

      const result = await service.create(dto);

      expect(repository.create).toHaveBeenCalledWith(dto);
      expect(repository.save).toHaveBeenCalledWith(saved);
      expect(result).toBeUndefined();
    });
  });

  describe("findAll", () => {
    it("should return all feedback entries ordered by createdAt DESC", async () => {
      const entries = [
        {
          id: "550e8400-e29b-41d4-a716-446655440000",
          fullName: "Ali Rezaei",
          email: "ali@example.com",
          subject: "Suggestion",
          message: "Great blog!",
          createdAt: new Date(),
        },
      ] as Feedback[];
      repository.find.mockResolvedValue(entries);

      const result = await service.findAll();

      expect(repository.find).toHaveBeenCalledWith({
        order: { createdAt: "DESC" },
      });
      expect(result).toEqual(entries);
    });
  });
});
