import { OmitType, PartialType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsOptional,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import {
  CreateProductDto,
  ProductVariantInputDto,
} from './create-product.dto.js';

export class UpdateProductVariantInputDto extends ProductVariantInputDto {
  @IsOptional()
  @IsUUID(undefined, { message: 'id varian harus berupa UUID yang valid.' })
  id?: string;
}

export class UpdateProductDto extends PartialType(
  OmitType(CreateProductDto, ['variants'] as const),
) {
  @IsOptional()
  @IsArray({ message: 'variants harus berupa array.' })
  @ArrayMaxSize(50, { message: 'variants maksimal 50 item.' })
  @ValidateNested({ each: true })
  @Type(() => UpdateProductVariantInputDto)
  variants?: UpdateProductVariantInputDto[];
}
