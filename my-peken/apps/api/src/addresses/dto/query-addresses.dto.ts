import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class QueryAddressesDto {
  @ApiPropertyOptional({ example: 'Denpasar' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
