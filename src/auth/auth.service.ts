import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { isEmail } from "class-validator";
import { Repository } from "typeorm";
import { Users } from "../database/entities/user.entity.js";
import type { LoginDto, RegisterDto } from "./dto/auth.dto.js";
import type { JwtPayload } from "./guards/jwt-auth.guard.js";
import { hashPassword, verifyPassword } from "./password.util.js";

export interface AuthTokenResponse {
  accessToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Users)
    private readonly usersRepository: Repository<Users>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<void> {
    const existingUser = await this.usersRepository.findOne({
      where: [{ email: dto.email }, { username: dto.username }],
    });

    if (existingUser) {
      throw new ConflictException("Email or username already exists");
    }

    const hashedPassword = await hashPassword(dto.password);
    const user = this.usersRepository.create({
      username: dto.username,
      email: dto.email,
      hashedPassword,
      profile: {},
    });

    await this.usersRepository.save(user);
  }

  async login(dto: LoginDto): Promise<AuthTokenResponse> {
    const where = isEmail(dto.usernameOrEmail)
      ? { email: dto.usernameOrEmail }
      : { username: dto.usernameOrEmail };

    const user = await this.usersRepository.findOne({ where });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const isPasswordValid = await verifyPassword(
      dto.password,
      user.hashedPassword,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    return this.signToken(user.id);
  }

  private async signToken(userId: number): Promise<AuthTokenResponse> {
    const payload: JwtPayload = { sub: userId };
    const accessToken = await this.jwtService.signAsync(payload);
    return { accessToken };
  }
}
