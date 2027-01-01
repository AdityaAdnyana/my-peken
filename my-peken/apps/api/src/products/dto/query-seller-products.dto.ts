import { IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto.js';

export const SELLER_PRODUCT_STATUS_OPTIONS = [
  'all',
  'active',
  'hidden',
] as const;

export type SellerProductStatusOption =
  (typeof SELLER_PRODUCT_STATUS_OPTIONS)[number];

export const SELLER_PRODUCT_SORT_OPTIONS = [
  'newest',
  'oldest',
  'price_asc',
  'price_desc',
  'stock_asc',
  'stock_desc',
] as const;

export type SellerProductSortOption =
  (typeof SELLER_PRODUCT_SORT_OPTIONS)[number];

export class QuerySellerProductsDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID(undefined, { message: 'storeId harus berupa UUID yang valid.' })
  storeId?: string;

  @IsOptional()
  @IsString({ message: 'keyword harus berupa teks.' })
  @MaxLength(120, { message: 'keyword maksimal 120 karakter.' })
  keyword?: string;

  @IsOptional()
  @IsString({ message: 'category harus berupa teks.' })
  @MaxLength(80, { message: 'category maksimal 80 karakter.' })
  category?: string;

  @IsOptional()
  @IsIn(SELLER_PRODUCT_STATUS_OPTIONS, {
    message: `status harus salah satu dari: ${SELLER_PRODUCT_STATUS_OPTIONS.join(', ')}.`,
  })
  status?: SellerProductStatusOption = 'all';

  @IsOptional()
  @IsIn(SELLER_PRODUCT_SORT_OPTIONS, {
    message: `sort harus salah satu dari: ${SELLER_PRODUCT_SORT_OPTIONS.join(', ')}.`,
  })
  sort?: SellerProductSortOption = 'newest';
}
