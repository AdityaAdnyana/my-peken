import { IsString, MaxLength, MinLength } from 'class-validator';

export class RejectKycDto {
  @IsString()
  @MinLength(10, { message: 'Alasan penolakan minimal 10 karakter.' })
  @MaxLength(500, { message: 'Alasan penolakan maksimal 500 karakter.' })
  reason: string;
}
