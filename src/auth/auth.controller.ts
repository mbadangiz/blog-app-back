import { Body, Controller, HttpCode, HttpStatus, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from "@nestjs/swagger";
import { AuthService, type AuthTokenResponse } from "./auth.service.js";
import { LoginDto, RegisterDto } from "./dto/auth.dto.js";

const SAMPLE_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImlhdCI6MTczMzkzMDAwMCwiZXhwIjoxNzM0MDE2NDAwfQ.signature";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post("register")
  @ApiOperation({
    summary: "Register a new user",
    description: "Creates a new user account with a hashed password.",
  })
  @ApiCreatedResponse({
    description: "User registered successfully",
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
        message:
          "username must be longer than or equal to 3 characters, email must be an email",
        success: false,
      },
    },
  })
  @ApiConflictResponse({
    description: "Email or username already exists",
    schema: {
      example: {
        data: null,
        code: 409,
        message: "Email or username already exists",
        success: false,
      },
    },
  })
  register(@Body() dto: RegisterDto): Promise<void> {
    return this.authService.register(dto);
  }

  @Post("login")
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: "Login with email or username and password",
    description:
      "Authenticates an existing user by email or username and returns a JWT containing only { sub: userId }.",
  })
  @ApiOkResponse({
    description: "User logged in successfully",
    schema: {
      example: {
        data: { accessToken: SAMPLE_JWT },
        code: 200,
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
        message:
          "usernameOrEmail must be longer than or equal to 3 characters, password should not be empty",
        success: false,
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: "Invalid credentials",
    schema: {
      example: {
        data: null,
        code: 401,
        message: "Invalid credentials",
        success: false,
      },
    },
  })
  login(@Body() dto: LoginDto): Promise<AuthTokenResponse> {
    return this.authService.login(dto);
  }
}
