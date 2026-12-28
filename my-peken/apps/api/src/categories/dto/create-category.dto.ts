import {
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import {
  SLUG_PATTERN,
  SLUG_PATTERN_MESSAGE,
} from '../../common/utils/validation.util.js';

export class CreateCategoryDto {
  @IsString({ message: 'name harus berupa teks.' })
  @IsNotEmpty({ message: 'name wajib diisi.' })
  @MaxLength(80, { message: 'name maksimal 80 karakter.' })
  name: string;

  @IsString({ message: 'slug harus berupa teks.' })
  @IsNotEmpty({ message: 'slug wajib diisi.' })
  @MaxLength(80, { message: 'slug maksimal 80 karakter.' })
  @Matches(SLUG_PATTERN, {
    message: SLUG_PATTERN_MESSAGE,
  })
  slug: string;

  @IsOptional()
  @IsString({ message: 'description harus berupa teks.' })
  @MaxLength(300, { message: 'description maksimal 300 karakter.' })
  description?: string;

  @IsOptional()
  @IsString({ message: 'icon harus berupa teks.' })
  @MaxLength(60, { message: 'icon maksimal 60 karakter.' })
  icon?: string;
}
