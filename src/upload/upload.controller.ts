import {
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiCreatedResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import type { Request } from "express";
import { diskStorage } from "multer";
import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { extname, join } from "node:path";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js";
import { type UploadResult, UploadService } from "./upload.service.js";

const UPLOADS_DIR = join(process.cwd(), "uploads");
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

@ApiTags("Upload")
@Controller("upload")
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          mkdirSync(UPLOADS_DIR, { recursive: true });
          callback(null, UPLOADS_DIR);
        },
        filename: (_req, file, callback) => {
          const extension = extname(file.originalname).toLowerCase();
          callback(null, `${randomUUID()}${extension}`);
        },
      }),
      limits: {
        fileSize: MAX_FILE_SIZE_BYTES,
      },
    }),
  )
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      required: ["file"],
      properties: {
        file: {
          type: "string",
          format: "binary",
          description: "File to upload (max 5 MB)",
        },
      },
    },
  })
  @ApiOperation({
    summary: "Upload a file to local storage",
    description:
      "Saves the uploaded file locally under /uploads and returns its accessible URL.",
  })
  @ApiCreatedResponse({
    description: "File uploaded successfully",
    schema: {
      example: {
        data: {
          url: "http://localhost:3000/uploads/550e8400-e29b-41d4-a716-446655440000.png",
          filename: "550e8400-e29b-41d4-a716-446655440000.png",
          originalName: "cover.png",
          mimeType: "image/png",
          size: 48210,
        },
        code: 201,
        message: "Success",
        success: true,
      },
    },
  })
  @ApiBadRequestResponse({
    description: "Missing file or invalid upload",
    schema: {
      example: {
        data: null,
        code: 400,
        message: "File is required",
        success: false,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Missing or invalid authentication token",
    schema: {
      example: {
        data: null,
        code: 401,
        message: "Missing authentication token",
        success: false,
      },
    },
  })
  uploadFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Req() req: Request,
  ): UploadResult {
    const baseUrl = `${req.protocol}://${req.get("host")}`;
    return this.uploadService.buildUploadResult(file, baseUrl);
  }
}
