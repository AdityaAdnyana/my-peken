import { Transform } from 'class-transformer';
import { IsNumber, Max, Min } from 'class-validator';
import { toNumberOrUndefined } from '../../common/utils/validation.util.js';

export class ReverseGeocodeQueryDto {
  @Transform(toNumberOrUndefined)
  @IsNumber({}, { message: 'latitude harus berupa angka.' })
  @Min(-90, { message: 'latitude minimal -90.' })
  @Max(90, { message: 'latitude maksimal 90.' })
  latitude: number;

  @Transform(toNumberOrUndefined)
  @IsNumber({}, { message: 'longitude harus berupa angka.' })
  @Min(-180, { message: 'longitude minimal -180.' })
  @Max(180, { message: 'longitude maksimal 180.' })
  longitude: number;
}
