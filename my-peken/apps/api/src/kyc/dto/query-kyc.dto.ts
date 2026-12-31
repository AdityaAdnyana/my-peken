import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { KycStatus } from '../../generated/prisma/client.js';
import { SARBAGITA_CITIES, type SarbagitaCity } from './create-kyc.dto.js';

export class QueryKycDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: KycStatus })
  @IsOptional()
  @IsEnum(KycStatus, {
    message: 'Status harus PENDING, APPROVED, atau REJECTED.',
  })
  status?: KycStatus;

  @ApiPropertyOptional({ enum: SARBAGITA_CITIES })
  @IsOptional()
  @IsIn(SARBAGITA_CITIES, {
    message: 'Kabupaten harus Denpasar, Badung, Gianyar, atau Tabanan.',
  })
  city?: SarbagitaCity;

  @ApiPropertyOptional({ example: 'Warung Sambal' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
