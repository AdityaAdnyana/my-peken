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

@Controller('kyc')
export class KycController {
  constructor(private readonly kycService: KycService) {}

  @Post()
  @UseInterceptors(FileFieldsInterceptor(KYC_UPLOAD_FIELDS, kycUploadOptions))
  submit(
    @ActorUserId() userId: string,
    @Body() dto: CreateKycDto,
    @UploadedFiles() files?: KycUploadedFiles,
  ) {
    return this.kycService.submit(userId, dto, files);
  }

  @Get('me')
  findMine(@ActorUserId() userId: string) {
    return this.kycService.findMine(userId);
  }

  @Get()
  findAll(@Query() query: QueryKycDto) {
    return this.kycService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.kycService.findOne(id);
  }

  @Patch(':id/approve')
  approve(
    @Param('id') id: string,
    @ActorUserId({ required: false }) adminId?: string,
  ) {
    return this.kycService.approve(id, adminId);
  }

  @Patch(':id/reject')
  reject(
    @Param('id') id: string,
    @Body() dto: RejectKycDto,
    @ActorUserId({ required: false }) adminId?: string,
  ) {
    return this.kycService.reject(id, dto, adminId);
  }
}
