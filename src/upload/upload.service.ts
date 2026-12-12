import { BadRequestException, Injectable } from "@nestjs/common";

export interface UploadResult {
  url: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
}

@Injectable()
export class UploadService {
  buildUploadResult(
    file: Express.Multer.File | undefined,
    baseUrl: string,
  ): UploadResult {
    if (!file) {
      throw new BadRequestException("File is required");
    }

    const normalizedBaseUrl = baseUrl.replace(/\/+$/, "");

    return {
      url: `${normalizedBaseUrl}/uploads/${file.filename}`,
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
    };
  }
}
