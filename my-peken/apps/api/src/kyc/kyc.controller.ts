import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiHeader,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthenticatedAdmin } from '../admin-auth/admin-auth.constants.js';
import { CurrentAdmin } from '../admin-auth/decorators/current-admin.decorator.js';
import { AdminJwtGuard } from '../admin-auth/guards/admin-jwt.guard.js';
import { ActorUserId } from '../common/decorators/actor-user-id.decorator.js';
import { CreateKycDto } from './dto/create-kyc.dto.js';
import { QueryKycDto } from './dto/query-kyc.dto.js';
import { RejectKycDto } from './dto/reject-kyc.dto.js';
import { KycService } from './kyc.service.js';
import {
  KYC_UPLOAD_FIELDS,
  kycUploadOptions,
  type KycUploadedFiles,
} from './kyc-upload.config.js';

@ApiTags('KYC')
@Controller('kyc')
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post()
  @ApiOperation({ summary: 'Daftar profil toko dan unggah dokumen KYC seller' })
  @ApiConsumes('multipart/form-data', 'application/json')
  @ApiHeader({ name: 'x-user-id', required: true, description: 'UUID akun seller' })
  @UseInterceptors(FileFieldsInterceptor(KYC_UPLOAD_FIELDS, kycUploadOptions))
  submit(
    @ActorUserId() userId: string,
    @Body() dto: CreateKycDto,
    @UploadedFiles() files?: KycUploadedFiles,
  ) {
    return this.kycService.submit(userId, dto, files);
  }

  @Get('me')
  @ApiOperation({ summary: 'Cek status pengajuan KYC milik seller saat ini' })
  @ApiHeader({ name: 'x-user-id', required: true, description: 'UUID akun seller' })
  findMine(@ActorUserId() userId: string) {
    return this.kycService.findMine(userId);
  }

  @Get()
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Daftar pengajuan KYC dengan filter dan pagination' })
  findAll(@Query() query: QueryKycDto) {
    return this.kycService.findAll(query);
  }

  @Get(':id')
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Detail lengkap satu pengajuan KYC toko' })
  findOne(@Param('id') id: string) {
    return this.kycService.findOne(id);
  }

  @Patch(':id/approve')
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Setujui pengajuan KYC dan buat toko otomatis' })
  approve(
    @Param('id') id: string,
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ) {
    return this.kycService.approve(id, admin.id);
  }

  @Patch(':id/reject')
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Tolak pengajuan KYC beserta alasan penolakan' })
  reject(
    @Param('id') id: string,
    @Body() dto: RejectKycDto,
    @CurrentAdmin() admin: AuthenticatedAdmin,
  ) {
    return this.kycService.reject(id, dto, admin.id);
  }
}
