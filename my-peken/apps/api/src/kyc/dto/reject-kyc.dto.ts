import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class RejectKycDto {
  @ApiProperty({
    example: 'Foto KTP kurang jelas, mohon unggah ulang di tempat terang.',
    minLength: 10,
    maxLength: 500,
  })
  @IsString()
  @MinLength(10, { message: 'Alasan penolakan minimal 10 karakter.' })
  @MaxLength(500, { message: 'Alasan penolakan maksimal 500 karakter.' })
  reason: string;
}
