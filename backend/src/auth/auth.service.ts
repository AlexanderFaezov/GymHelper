import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto, LoginDto } from './dto';

export interface JwtPayload {
  sub: string;
  username: string;
  role: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto): Promise<{ user: any; tokens: TokenPair }> {
    // Проверяем инвайт-код
    const masterCode = this.configService.get<string>('MASTER_INVITE_CODE', 'FITPULSE-2026');
    const inviteRecord = await this.prisma.inviteCode.findUnique({
      where: { code: dto.inviteCode },
    });

    if (dto.inviteCode !== masterCode && !inviteRecord) {
      throw new BadRequestException('Недействительный инвайт-код');
    }

    if (inviteRecord && inviteRecord.usedBy) {
      throw new BadRequestException('Инвайт-код уже использован');
    }

    if (inviteRecord && inviteRecord.expiresAt && inviteRecord.expiresAt < new Date()) {
      throw new BadRequestException('Инвайт-код истёк');
    }

    // Проверяем уникальность username
    const existing = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (existing) {
      throw new ConflictException('Пользователь с таким именем уже существует');
    }

    // Хешируем пароль
    const passwordHash = await bcrypt.hash(dto.password, 12);

    // Генерируем персональный инвайт-код для нового пользователя
    const personalInviteCode = `FP-${uuidv4().slice(0, 8).toUpperCase()}`;

    // Создаём пользователя
    const user = await this.prisma.user.create({
      data: {
        username: dto.username,
        displayName: dto.displayName,
        passwordHash,
        inviteCode: personalInviteCode,
        invitedBy: inviteRecord?.createdBy,
      },
      select: {
        id: true,
        username: true,
        displayName: true,
        role: true,
        inviteCode: true,
        fitnessLevel: true,
        fitnessGoal: true,
        createdAt: true,
      },
    });

    // Помечаем инвайт-код как использованный
    if (inviteRecord) {
      await this.prisma.inviteCode.update({
        where: { id: inviteRecord.id },
        data: { usedBy: user.id, usedAt: new Date() },
      });
    }

    // Генерируем токены
    const tokens = await this.generateTokens({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    return { user, tokens };
  }

  async login(dto: LoginDto): Promise<{ user: any; tokens: TokenPair }> {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user) {
      throw new UnauthorizedException('Неверное имя пользователя или пароль');
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Неверное имя пользователя или пароль');
    }

    const tokens = await this.generateTokens({
      sub: user.id,
      username: user.username,
      role: user.role,
    });

    const { passwordHash, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, tokens };
  }

  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    try {
      const payload = this.jwtService.verify<JwtPayload>(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'fitpulse-refresh-secret'),
      });

      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
      });

      if (!user) {
        throw new UnauthorizedException('Пользователь не найден');
      }

      return this.generateTokens({
        sub: user.id,
        username: user.username,
        role: user.role,
      });
    } catch {
      throw new UnauthorizedException('Недействительный refresh token');
    }
  }

  async generateInviteCode(userId: string): Promise<string> {
    const code = `FP-${uuidv4().slice(0, 8).toUpperCase()}`;

    await this.prisma.inviteCode.create({
      data: {
        code,
        createdBy: userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 дней
      },
    });

    return code;
  }

  private async generateTokens(payload: JwtPayload): Promise<TokenPair> {
    const accessToken = await this.jwtService.signAsync(payload as any, {
      secret: this.configService.get<string>('JWT_SECRET', 'fitpulse-secret'),
      expiresIn: (this.configService.get<string>('JWT_EXPIRES_IN', '15m') || '15m') as any,
    });

    const refreshToken = await this.jwtService.signAsync(payload as any, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'fitpulse-refresh-secret'),
      expiresIn: (this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d') || '7d') as any,
    });

    return { accessToken, refreshToken };
  }
}
