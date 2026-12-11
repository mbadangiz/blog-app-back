import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import type { Response } from "express";
import type { ApiResponse } from "../interfaces/api-response.interface.js";

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let code = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";

    if (exception instanceof HttpException) {
      code = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === "string") {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === "object" &&
        exceptionResponse !== null &&
        "message" in exceptionResponse
      ) {
        const rawMessage = (exceptionResponse as { message: unknown }).message;
        if (Array.isArray(rawMessage)) {
          message = rawMessage.join(", ");
        } else if (typeof rawMessage === "string") {
          message = rawMessage;
        }
      }
    }

    const body: ApiResponse<null> = {
      data: null,
      code,
      message,
      success: false,
    };

    response.status(code).json(body);
  }
}
