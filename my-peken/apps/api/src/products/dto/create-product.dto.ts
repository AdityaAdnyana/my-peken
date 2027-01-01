import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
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
  ValidateNested,
} from 'class-validator';
import {
  SLUG_PATTERN,
  SLUG_PATTERN_MESSAGE,
} from '../../common/utils/validation.util.js';

export class ProductImageInputDto {
  @IsString({ message: 'imageUrl harus berupa teks.' })
  @IsNotEmpty({ message: 'imageUrl wajib diisi.' })
  @MaxLength(500, { message: 'imageUrl maksimal 500 karakter.' })
  imageUrl: string;

  @IsOptional()
  @IsString({ message: 'altText harus berupa teks.' })
  @MaxLength(200, { message: 'altText maksimal 200 karakter.' })
  altText?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'sortOrder harus berupa bilangan bulat.' })
  @Min(0, { message: 'sortOrder minimal 0.' })
  sortOrder?: number;
}

export class ProductVariantInputDto {
  @IsString({ message: 'sku varian harus berupa teks.' })
  @IsNotEmpty({ message: 'sku varian wajib diisi.' })
  @MaxLength(80, { message: 'sku varian maksimal 80 karakter.' })
  sku: string;

  @IsString({ message: 'name varian harus berupa teks.' })
  @IsNotEmpty({ message: 'name varian wajib diisi.' })
  @MaxLength(120, { message: 'name varian maksimal 120 karakter.' })
  name: string;

  @IsOptional()
  @IsString({ message: 'description varian harus berupa teks.' })
  @MaxLength(500, { message: 'description varian maksimal 500 karakter.' })
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'priceDelta varian harus berupa angka.' })
  priceDelta?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'stock varian harus berupa bilangan bulat.' })
  @Min(0, { message: 'stock varian minimal 0.' })
  stock?: number;
}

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

  @IsOptional()
  @IsString({ message: 'slug harus berupa teks.' })
  @IsNotEmpty({ message: 'slug wajib diisi.' })
  @MaxLength(160, { message: 'slug maksimal 160 karakter.' })
  @Matches(SLUG_PATTERN, {
    message: SLUG_PATTERN_MESSAGE,
  })
  slug?: string;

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
  @Type(() => Number)
  @IsInt({ message: 'minimumOrderQuantity harus berupa bilangan bulat.' })
  @Min(1, { message: 'minimumOrderQuantity minimal 1.' })
  minimumOrderQuantity?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'weightGrams harus berupa bilangan bulat.' })
  @Min(1, { message: 'weightGrams minimal 1.' })
  weightGrams?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'widthCm harus berupa angka.' })
  @Min(0, { message: 'widthCm minimal 0.' })
  widthCm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'heightCm harus berupa angka.' })
  @Min(0, { message: 'heightCm minimal 0.' })
  heightCm?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'lengthCm harus berupa angka.' })
  @Min(0, { message: 'lengthCm minimal 0.' })
  lengthCm?: number;

  @IsOptional()
  @IsString({ message: 'warrantyInformation harus berupa teks.' })
  @MaxLength(255, { message: 'warrantyInformation maksimal 255 karakter.' })
  warrantyInformation?: string;

  @IsOptional()
  @IsString({ message: 'shippingInformation harus berupa teks.' })
  @MaxLength(255, { message: 'shippingInformation maksimal 255 karakter.' })
  shippingInformation?: string;

  @IsOptional()
  @IsString({ message: 'returnPolicy harus berupa teks.' })
  @MaxLength(255, { message: 'returnPolicy maksimal 255 karakter.' })
  returnPolicy?: string;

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

  @IsOptional()
  @IsBoolean({ message: 'isActive harus berupa boolean.' })
  isActive?: boolean;

  @IsOptional()
  @IsArray({ message: 'images harus berupa array.' })
  @ArrayMaxSize(10, { message: 'images maksimal 10 item.' })
  @ValidateNested({ each: true })
  @Type(() => ProductImageInputDto)
  images?: ProductImageInputDto[];

  @IsOptional()
  @IsArray({ message: 'tags harus berupa array.' })
  @ArrayMaxSize(20, { message: 'tags maksimal 20 item.' })
  @IsString({ each: true, message: 'Setiap tag harus berupa teks.' })
  @IsNotEmpty({ each: true, message: 'Setiap tag tidak boleh kosong.' })
  @MaxLength(50, { each: true, message: 'Setiap tag maksimal 50 karakter.' })
  tags?: string[];

  @IsOptional()
  @IsArray({ message: 'variants harus berupa array.' })
  @ArrayMaxSize(50, { message: 'variants maksimal 50 item.' })
  @ValidateNested({ each: true })
  @Type(() => ProductVariantInputDto)
  variants?: ProductVariantInputDto[];
}
