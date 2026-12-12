import { Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import { ApiOkResponse, ApiOperation, ApiTags } from "@nestjs/swagger";
import { type SeedResult, SeedService } from "./seed.service.js";

@ApiTags("Seed")
@Controller("seed")
export class SeedController {
  constructor(private readonly seedService: SeedService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Seed initial categories and 24 blogs",
    description:
      "Idempotently seeds initial categories, sample authors, and 24 blog posts into the database.",
  })
  @ApiOkResponse({
    description: "Database seeded successfully",
    schema: {
      example: {
        data: {
          categoriesCreated: 8,
          authorsCreated: 2,
          blogsCreated: 24,
        },
        code: 200,
        message: "Success",
        success: true,
      },
    },
  })
  run(): Promise<SeedResult> {
    return this.seedService.run();
  }
}
