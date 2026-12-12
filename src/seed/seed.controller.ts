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
    summary: "Seed initial categories",
    description: "Idempotently seeds initial blog categories into the database.",
  })
  @ApiOkResponse({
    description: "Categories seeded successfully",
    schema: {
      example: {
        data: {
          categoriesCreated: 8,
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
