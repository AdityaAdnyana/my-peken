import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { ActorUserId } from '../common/decorators/actor-user-id.decorator.js';
import { CreateKycDto } from './dto/create-kyc.dto.js';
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
}
