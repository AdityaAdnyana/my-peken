import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginAdminDto {
  @ApiProperty({ example: 'admin@mypeken.id' })
  @IsEmail({}, { message: 'Format email admin tidak valid.' })
  email: string;

  @ApiProperty({ example: 'admin123', minLength: 6, maxLength: 100 })
  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter.' })
  @MaxLength(100, { message: 'Password maksimal 100 karakter.' })
  password: string;
}
