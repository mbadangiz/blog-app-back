import { Body, Controller, Get, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import type { Feedback } from "../database/entities/feedback.entity.js";
import { CreateFeedbackDto } from "./dto/feedback.dto.js";
import { FeedbackService } from "./feedback.service.js";

const SAMPLE_FEEDBACK = {
  id: "550e8400-e29b-41d4-a716-446655440000",
  fullName: "Ali Rezaei",
  email: "ali@example.com",
  subject: "Suggestion for dark mode",
  message: "It would be great to have a dark mode toggle in the blog.",
  createdAt: "2026-12-12T10:30:00.000Z",
  updatedAt: "2026-12-12T10:30:00.000Z",
};

@ApiTags("Feedback")
@Controller("feedback")
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  @ApiOperation({
    summary: "Submit feedback or suggestion",
    description: "Creates a new entry in the feedback and suggestion box.",
  })
  @ApiCreatedResponse({
    description: "Feedback submitted successfully",
    schema: {
      example: {
        data: null,
        code: 201,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Validation failed",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "email must be an email, subject should not be empty",
        success: false,
      },
    },
  })
  create(@Body() dto: CreateFeedbackDto): Promise<void> {
    return this.feedbackService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: "Get all feedback entries",
    description:
      "Returns all submitted feedback and suggestions ordered by newest first.",
  })
  @ApiOkResponse({
    description: "Feedback entries retrieved successfully",
    schema: {
      example: {
        data: [SAMPLE_FEEDBACK],
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  findAll(): Promise<Feedback[]> {
    return this.feedbackService.findAll();
  }
}
