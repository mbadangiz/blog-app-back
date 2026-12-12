import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import type { Response } from "express";
import { map, type Observable } from "rxjs";
import type {
  ApiResponse,
  PaginatedResult,
} from "../interfaces/api-response.interface.js";

function isPaginatedResult<T>(value: unknown): value is PaginatedResult<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    "data" in value &&
    "meta" in value &&
    Array.isArray((value as PaginatedResult<T>).data)
  );
}

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    const response = context.switchToHttp().getResponse<Response>();

    return next.handle().pipe(
      map((result) => {
        if (isPaginatedResult<T>(result)) {
          return {
            data: result.data as unknown as T,
            meta: result.meta,
            code: response.statusCode,
            message: "Success",
            success: true,
          };
        }

        return {
          data: result ?? null,
          code: response.statusCode,
          message: "Success",
          success: true,
        };
      }),
    );
  }
}
