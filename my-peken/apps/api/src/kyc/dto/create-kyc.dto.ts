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

export const SARBAGITA_CITIES = [
  'Denpasar',
  'Badung',
  'Gianyar',
  'Tabanan',
] as const;

export type SarbagitaCity = (typeof SARBAGITA_CITIES)[number];

export class CreateKycDto {
  @IsString()
  @MinLength(3, { message: 'Nama toko minimal 3 karakter.' })
  @MaxLength(100, { message: 'Nama toko maksimal 100 karakter.' })
  storeName: string;

  @IsString()
  @Matches(/^(\+62|62|0)8[1-9][0-9]{7,11}$/, {
    message: 'Nomor telepon harus berupa nomor HP Indonesia yang valid.',
  })
  phone: string;

  @IsString()
  @MinLength(10, { message: 'Deskripsi toko minimal 10 karakter.' })
  @MaxLength(1000, { message: 'Deskripsi toko maksimal 1000 karakter.' })
  description: string;

  @IsString()
  @Matches(/^\d{16}$/, { message: 'NIK wajib terdiri dari 16 digit angka.' })
  nik: string;

  @IsString()
  @MinLength(2, { message: 'Nama bank wajib diisi.' })
  @MaxLength(80)
  bankName: string;

  @IsString()
  @Matches(/^\d{8,20}$/, {
    message: 'Nomor rekening harus terdiri dari 8-20 digit angka.',
  })
  bankAccountNumber: string;

  @IsString()
  @MinLength(3, { message: 'Nama pemilik rekening minimal 3 karakter.' })
  @MaxLength(100)
  bankAccountHolder: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  province?: string;

  @IsString()
  @IsIn(SARBAGITA_CITIES, {
    message: 'Kabupaten harus termasuk wilayah Sarbagita (Denpasar, Badung, Gianyar, Tabanan).',
  })
  city: SarbagitaCity;

  @IsString()
  @MinLength(10, { message: 'Alamat lengkap toko minimal 10 karakter.' })
  @MaxLength(300)
  address: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Latitude harus berupa angka.' })
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Longitude harus berupa angka.' })
  longitude?: number;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  ktpUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  selfieKtpUrl?: string;
}
