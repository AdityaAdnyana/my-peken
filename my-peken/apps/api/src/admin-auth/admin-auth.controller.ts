import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedAdmin } from './admin-auth.constants.js';
import { AdminAuthService } from './admin-auth.service.js';
import { CurrentAdmin } from './decorators/current-admin.decorator.js';
import { LoginAdminDto } from './dto/login-admin.dto.js';
import { AdminJwtGuard } from './guards/admin-jwt.guard.js';

@ApiTags('Admin Auth')
@Controller('admin-auth')
export class AdminAuthController {
  constructor(private readonly adminAuthService: AdminAuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  @ApiOperation({ summary: 'Login admin menggunakan email dan password' })
  login(@Body() dto: LoginAdminDto) {
    return this.adminAuthService.login(dto);
  }

  @Get('me')
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ambil profil admin dari token JWT aktif' })
  getProfile(@CurrentAdmin() admin: AuthenticatedAdmin) {
    return this.adminAuthService.getProfile(admin.id);
  }
}
