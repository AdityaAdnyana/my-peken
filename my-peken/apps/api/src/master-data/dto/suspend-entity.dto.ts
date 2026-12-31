import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ModerationStatus } from '../../generated/prisma/client.js';

export const SUSPEND_TYPES = [
  ModerationStatus.SUSPENDED_TEMPORARY,
  ModerationStatus.SUSPENDED_PERMANENT,
] as const;

export type SuspendType = (typeof SUSPEND_TYPES)[number];

export class SuspendEntityDto {
  @ApiProperty({
    enum: SUSPEND_TYPES,
    example: ModerationStatus.SUSPENDED_TEMPORARY,
  })
  @IsIn(SUSPEND_TYPES, {
    message:
      'Jenis suspend harus SUSPENDED_TEMPORARY atau SUSPENDED_PERMANENT.',
  })
  type: SuspendType;

  @ApiPropertyOptional({
    example: 7,
    minimum: 1,
    maximum: 365,
    description: 'Wajib diisi jika jenis suspend SUSPENDED_TEMPORARY.',
  })
  @ValidateIf(
    (dto: SuspendEntityDto) =>
      dto.type === ModerationStatus.SUSPENDED_TEMPORARY,
  )
  @Type(() => Number)
  @IsInt({ message: 'Durasi suspend harus berupa bilangan bulat hari.' })
  @Min(1, { message: 'Durasi suspend minimal 1 hari.' })
  @Max(365, { message: 'Durasi suspend maksimal 365 hari.' })
  durationDays?: number;

  @ApiProperty({
    example: 'Melanggar ketentuan penjualan produk tanpa izin edar.',
    minLength: 5,
    maxLength: 500,
  })
  @IsString()
  @MinLength(5, { message: 'Alasan suspend minimal 5 karakter.' })
  @MaxLength(500, { message: 'Alasan suspend maksimal 500 karakter.' })
  reason: string;
}
