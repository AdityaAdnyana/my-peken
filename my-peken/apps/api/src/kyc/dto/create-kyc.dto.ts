import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

import {
  INDONESIA_PHONE_REGEX,
  SARBAGITA_CITIES,
  type SarbagitaCity,
} from '../../common/utils/sarbagita.util.js';

export { SARBAGITA_CITIES, type SarbagitaCity };

export class CreateKycDto {
  @ApiProperty({ example: 'Warung Sambal Bongkot Bu Komang' })
  @IsString()
  @MinLength(3, { message: 'Nama toko minimal 3 karakter.' })
  @MaxLength(100, { message: 'Nama toko maksimal 100 karakter.' })
  storeName: string;

  @ApiProperty({ example: '081238891201' })
  @IsString()
  @Matches(INDONESIA_PHONE_REGEX, {
    message: 'Nomor telepon harus berupa nomor HP Indonesia yang valid.',
  })
  phone: string;

  @ApiProperty({ example: 'Aneka sambal khas Bali buatan rumahan tanpa pengawet.' })
  @IsString()
  @MinLength(10, { message: 'Deskripsi toko minimal 10 karakter.' })
  @MaxLength(1000, { message: 'Deskripsi toko maksimal 1000 karakter.' })
  description: string;

  @ApiProperty({ example: '5171024805920003' })
  @IsString()
  @Matches(/^\d{16}$/, { message: 'NIK wajib terdiri dari 16 digit angka.' })
  nik: string;

  @ApiProperty({ example: 'Bank BPD Bali' })
  @IsString()
  @MinLength(2, { message: 'Nama bank wajib diisi.' })
  @MaxLength(80)
  bankName: string;

  @ApiProperty({ example: '0110202088123' })
  @IsString()
  @Matches(/^\d{8,20}$/, {
    message: 'Nomor rekening harus terdiri dari 8-20 digit angka.',
  })
  bankAccountNumber: string;

  @ApiProperty({ example: 'Ni Komang Ayu Lestari' })
  @IsString()
  @MinLength(3, { message: 'Nama pemilik rekening minimal 3 karakter.' })
  @MaxLength(100)
  bankAccountHolder: string;

  @ApiPropertyOptional({ example: 'Provinsi Bali' })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  province?: string;

  @ApiProperty({ enum: SARBAGITA_CITIES, example: 'Denpasar' })
  @IsString()
  @IsIn(SARBAGITA_CITIES, {
    message: 'Kabupaten harus termasuk wilayah Sarbagita (Denpasar, Badung, Gianyar, Tabanan).',
  })
  city: SarbagitaCity;

  @ApiProperty({ example: 'Jl. Tukad Yeh Aya No. 45, Panjer, Denpasar Selatan' })
  @IsString()
  @MinLength(10, { message: 'Alamat lengkap toko minimal 10 karakter.' })
  @MaxLength(300)
  address: string;

  @ApiPropertyOptional({ example: -8.6783 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Latitude harus berupa angka.' })
  latitude?: number;

  @ApiPropertyOptional({ example: 115.2287 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Longitude harus berupa angka.' })
  longitude?: number;

  @ApiPropertyOptional({ example: '/uploads/kyc/logo.png' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

  @ApiPropertyOptional({ example: '/uploads/kyc/ktp.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  ktpUrl?: string;

  @ApiPropertyOptional({ example: '/uploads/kyc/selfie.jpg' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  selfieKtpUrl?: string;
}
