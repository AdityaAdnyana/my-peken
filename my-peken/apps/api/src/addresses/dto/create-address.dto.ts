import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { INDONESIA_PHONE_REGEX } from '../../common/utils/sarbagita.util.js';

export class CreateAddressDto {
  @ApiPropertyOptional({ example: 'Rumah' })
  @IsOptional()
  @IsString()
  @ValidateIf((_obj, value) => value !== '')
  @MinLength(2, { message: 'Label alamat minimal 2 karakter.' })
  @MaxLength(50, { message: 'Label alamat maksimal 50 karakter.' })
  label?: string;

  @ApiProperty({ example: 'Ni Komang Ayu Lestari' })
  @IsString()
  @MinLength(2, { message: 'Nama penerima minimal 2 karakter.' })
  @MaxLength(100, { message: 'Nama penerima maksimal 100 karakter.' })
  recipientName: string;

  @ApiProperty({ example: '081238891201' })
  @IsString()
  @Matches(INDONESIA_PHONE_REGEX, {
    message: 'Nomor HP penerima harus berupa nomor HP Indonesia yang valid.',
  })
  recipientPhone: string;

  @ApiProperty({ example: 'Jl. Mahendradatta No. 18' })
  @IsString()
  @MinLength(5, { message: 'Detail alamat minimal 5 karakter.' })
  @MaxLength(300, { message: 'Detail alamat maksimal 300 karakter.' })
  streetAddress: string;

  @ApiProperty({ example: 'Denpasar Barat' })
  @IsString()
  @MinLength(2, { message: 'Kecamatan minimal 2 karakter.' })
  @MaxLength(100, { message: 'Kecamatan maksimal 100 karakter.' })
  district: string;

  @ApiProperty({ example: 'Denpasar' })
  @IsString()
  @MinLength(2, { message: 'Kabupaten/kota minimal 2 karakter.' })
  @MaxLength(60, { message: 'Kabupaten/kota maksimal 60 karakter.' })
  city: string;

  @ApiProperty({ example: 'Provinsi Bali' })
  @IsString()
  @MinLength(2, { message: 'Provinsi wajib diisi.' })
  @MaxLength(60, { message: 'Provinsi maksimal 60 karakter.' })
  province: string;

  @ApiProperty({ example: '80119' })
  @IsString()
  @Matches(/^\d{5}$/, {
    message: 'Kode pos harus terdiri dari 5 digit angka.',
  })
  postalCode: string;

  @ApiProperty({ example: -8.6704582 })
  @Type(() => Number)
  @IsNumber({}, { message: 'Latitude harus berupa angka.' })
  @Min(-90, { message: 'Latitude tidak valid.' })
  @Max(90, { message: 'Latitude tidak valid.' })
  latitude: number;

  @ApiProperty({ example: 115.2263741 })
  @Type(() => Number)
  @IsNumber({}, { message: 'Longitude harus berupa angka.' })
  @Min(-180, { message: 'Longitude tidak valid.' })
  @Max(180, { message: 'Longitude tidak valid.' })
  longitude: number;

  @ApiPropertyOptional({ example: 'Gerbang hijau sebelah warung kopi' })
  @IsOptional()
  @IsString()
  @MaxLength(200, { message: 'Catatan kurir maksimal 200 karakter.' })
  courierNote?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;
}
