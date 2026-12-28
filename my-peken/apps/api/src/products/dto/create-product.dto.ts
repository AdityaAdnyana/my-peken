import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import {
  SLUG_PATTERN,
  SLUG_PATTERN_MESSAGE,
} from '../../common/utils/validation.util.js';

export class CreateProductDto {
  @IsUUID(undefined, { message: 'categoryId harus berupa UUID yang valid.' })
  categoryId: string;

  @IsOptional()
  @IsUUID(undefined, { message: 'storeId harus berupa UUID yang valid.' })
  storeId?: string;

  @IsString({ message: 'title harus berupa teks.' })
  @IsNotEmpty({ message: 'title wajib diisi.' })
  @MaxLength(160, { message: 'title maksimal 160 karakter.' })
  title: string;

  @IsString({ message: 'slug harus berupa teks.' })
  @IsNotEmpty({ message: 'slug wajib diisi.' })
  @MaxLength(160, { message: 'slug maksimal 160 karakter.' })
  @Matches(SLUG_PATTERN, {
    message: SLUG_PATTERN_MESSAGE,
  })
  slug: string;

  @IsString({ message: 'description harus berupa teks.' })
  @IsNotEmpty({ message: 'description wajib diisi.' })
  @MaxLength(2000, { message: 'description maksimal 2000 karakter.' })
  description: string;

  @IsString({ message: 'sku harus berupa teks.' })
  @IsNotEmpty({ message: 'sku wajib diisi.' })
  @MaxLength(80, { message: 'sku maksimal 80 karakter.' })
  sku: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'basePrice harus berupa angka.' })
  @Min(0, { message: 'basePrice minimal 0.' })
  basePrice: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'discountPercentage harus berupa angka.' })
  @Min(0, { message: 'discountPercentage minimal 0.' })
  @Max(100, { message: 'discountPercentage maksimal 100.' })
  discountPercentage?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'stock harus berupa bilangan bulat.' })
  @Min(0, { message: 'stock minimal 0.' })
  stock?: number;

  @IsOptional()
  @IsString({ message: 'brand harus berupa teks.' })
  @MaxLength(100, { message: 'brand maksimal 100 karakter.' })
  brand?: string;

  @IsOptional()
  @IsString({ message: 'hook harus berupa teks.' })
  @MaxLength(160, { message: 'hook maksimal 160 karakter.' })
  hook?: string;

  @IsString({ message: 'thumbnailUrl harus berupa teks.' })
  @IsNotEmpty({ message: 'thumbnailUrl wajib diisi.' })
  @MaxLength(500, { message: 'thumbnailUrl maksimal 500 karakter.' })
  thumbnailUrl: string;
}
