import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { AuthResponse } from './types/auth-response.type';
import { AuthUser } from './types/auth-user.type';
import { JwtPayload } from './types/jwt-payload.type';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly saltRounds = 12;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    try {
      const password = await bcrypt.hash(registerDto.password, this.saltRounds);
      const user = await this.prisma.user.create({
        data: {
          email: registerDto.email,
          password,
        },
        select: {
          id: true,
          email: true,
          createdAt: true,
        },
      });

      return this.buildAuthResponse(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email already registered');
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'EACCES'
      ) {
        throw new ServiceUnavailableException(
          'Database access denied. Verify DATABASE_URL permissions and migrations.',
        );
      }

      this.throwHttpError(error);
    }
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    try {
      const user = await this.prisma.user.findUnique({
        where: {
          email: loginDto.email.toLowerCase(),
        },
      });

      if (!user) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const isPasswordValid = await bcrypt.compare(
        loginDto.password,
        user.password,
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      return this.buildAuthResponse({
        id: user.id,
        email: user.email,
        createdAt: user.createdAt,
      });
    } catch (error) {
      this.throwHttpError(error);
    }
  }

  private async buildAuthResponse(user: AuthUser): Promise<AuthResponse> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
    };

    return {
      accessToken: await this.jwtService.signAsync(payload),
      user,
    };
  }

  private throwHttpError(error: unknown): never {
    if (error instanceof HttpException) {
      throw error;
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'EACCES'
    ) {
      throw new ServiceUnavailableException(
        'Database access denied. Verify DATABASE_URL permissions and migrations.',
      );
    }

    this.logger.error('Authentication flow failed', error);
    throw new InternalServerErrorException('Unexpected authentication error');
  }
}
