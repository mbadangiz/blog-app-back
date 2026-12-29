import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import type { JwtPayload } from "./jwt-auth.guard.js";

export interface OptionalAuthenticatedRequest extends Request {
  user?: JwtPayload;
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<OptionalAuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      return true;
    }

    const [type, token] = authHeader.split(" ");
    if (type !== "Bearer" || !token) {
      return true;
    }

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token);
      if (typeof payload?.sub === "number") {
        request.user = { sub: payload.sub };
      }
    } catch {
      // Public endpoint: ignore invalid/expired tokens
    }

    return true;
  }
}
