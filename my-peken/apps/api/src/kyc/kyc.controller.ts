import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import {
  ApiConsumes,
  ApiHeader,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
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
  @ApiOperation({ summary: 'Daftar pengajuan KYC dengan filter dan pagination' })
  findAll(@Query() query: QueryKycDto) {
    return this.kycService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail lengkap satu pengajuan KYC toko' })
  findOne(@Param('id') id: string) {
    return this.kycService.findOne(id);
  }

  @Patch(':id/approve')
  @ApiOperation({ summary: 'Setujui pengajuan KYC dan buat toko otomatis' })
  approve(
    @Param('id') id: string,
    @ActorUserId({ required: false }) adminId?: string,
  ) {
    return this.kycService.approve(id, adminId);
  }

  @Patch(':id/reject')
  @ApiOperation({ summary: 'Tolak pengajuan KYC beserta alasan penolakan' })
  reject(
    @Param('id') id: string,
    @Body() dto: RejectKycDto,
    @ActorUserId({ required: false }) adminId?: string,
  ) {
    return this.kycService.reject(id, dto, adminId);
  }
}
