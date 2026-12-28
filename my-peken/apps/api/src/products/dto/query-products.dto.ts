import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';
import { toNumberOrUndefined } from '../../common/utils/validation.util.js';

export const PRODUCT_SORT_OPTIONS = [
  'newest',
  'oldest',
  'price_asc',
  'price_desc',
  'nearest',
] as const;

export type ProductSortOption = (typeof PRODUCT_SORT_OPTIONS)[number];

export class QueryProductsDto extends PaginationQueryDto {
  @IsOptional()
  @IsString({ message: 'keyword harus berupa teks.' })
  @MaxLength(120, { message: 'keyword maksimal 120 karakter.' })
  keyword?: string;

  @IsOptional()
  @IsString({ message: 'category harus berupa teks.' })
  @MaxLength(80, { message: 'category maksimal 80 karakter.' })
  category?: string;

  @IsOptional()
  @IsIn(PRODUCT_SORT_OPTIONS, {
    message: `sort harus salah satu dari: ${PRODUCT_SORT_OPTIONS.join(', ')}.`,
  })
  sort?: ProductSortOption = 'newest';

  @IsOptional()
  @Transform(toNumberOrUndefined)
  @IsNumber({}, { message: 'latitude harus berupa angka.' })
  @Min(-90, { message: 'latitude minimal -90.' })
  @Max(90, { message: 'latitude maksimal 90.' })
  latitude?: number;

  @IsOptional()
  @Transform(toNumberOrUndefined)
  @IsNumber({}, { message: 'longitude harus berupa angka.' })
  @Min(-180, { message: 'longitude minimal -180.' })
  @Max(180, { message: 'longitude maksimal 180.' })
  longitude?: number;

  @IsOptional()
  @Transform(toNumberOrUndefined)
  @IsNumber({}, { message: 'radiusKm harus berupa angka.' })
  @Min(0.1, { message: 'radiusKm minimal 0.1.' })
  radiusKm?: number;
}
