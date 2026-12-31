import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcrypt';
import { ModerationStatus, UserRole } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { AdminJwtPayload } from './admin-auth.constants.js';
import type { LoginAdminDto } from './dto/login-admin.dto.js';

const ADMIN_PROFILE_SELECT = {
  id: true,
  email: true,
  fullName: true,
  phone: true,
  city: true,
  role: true,
  status: true,
  createdAt: true,
} as const;

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginAdminDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        passwordHash: true,
        role: true,
        status: true,
      },
    });

    if (!user || user.role !== UserRole.ADMIN) {
      throw new UnauthorizedException('Email atau password admin salah.');
    }

    const passwordMatched = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatched) {
      throw new UnauthorizedException('Email atau password admin salah.');
    }

    if (user.status !== ModerationStatus.ACTIVE) {
      throw new UnauthorizedException('Akun admin tidak aktif.');
    }

    const payload: AdminJwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      admin: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    };
  }

  async getProfile(adminId: string) {
    const admin = await this.prisma.user.findUnique({
      where: { id: adminId },
      select: ADMIN_PROFILE_SELECT,
    });

    if (
      !admin ||
      admin.role !== UserRole.ADMIN ||
      admin.status !== ModerationStatus.ACTIVE
    ) {
      throw new UnauthorizedException('Sesi admin tidak valid.');
    }

    return admin;
  }
}
