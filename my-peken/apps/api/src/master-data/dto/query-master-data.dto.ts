import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { UserRole } from '../../generated/prisma/client.js';
import {
  SARBAGITA_CITIES,
  type SarbagitaCity,
} from '../../kyc/dto/create-kyc.dto.js';

export const MASTER_STATUS_FILTERS = [
  'ACTIVE',
  'SUSPENDED',
  'SUSPENDED_TEMPORARY',
  'SUSPENDED_PERMANENT',
] as const;

export type MasterStatusFilter = (typeof MASTER_STATUS_FILTERS)[number];

export const MASTER_USER_ROLES = [UserRole.BUYER, UserRole.SELLER] as const;

export type MasterUserRole = (typeof MASTER_USER_ROLES)[number];

export class QueryMasterDataDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: MASTER_STATUS_FILTERS })
  @IsOptional()
  @IsIn(MASTER_STATUS_FILTERS, {
    message:
      'Status harus ACTIVE, SUSPENDED, SUSPENDED_TEMPORARY, atau SUSPENDED_PERMANENT.',
  })
  status?: MasterStatusFilter;

  @ApiPropertyOptional({ enum: SARBAGITA_CITIES })
  @IsOptional()
  @IsIn(SARBAGITA_CITIES, {
    message: 'Kabupaten harus Denpasar, Badung, Gianyar, atau Tabanan.',
  })
  city?: SarbagitaCity;

  @ApiPropertyOptional({ example: 'komang' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class QueryUsersDto extends QueryMasterDataDto {
  @ApiPropertyOptional({ enum: MASTER_USER_ROLES })
  @IsOptional()
  @IsIn(MASTER_USER_ROLES, {
    message: 'Role harus BUYER atau SELLER.',
  })
  role?: MasterUserRole;
}
