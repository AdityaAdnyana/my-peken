import { Controller, Get, Query } from '@nestjs/common';
import { ReverseGeocodeQueryDto } from './dto/reverse-geocode-query.dto.js';
import { LocationsService } from './locations.service.js';

@Controller('locations')
export class LocationsController {
  constructor(private readonly locationsService: LocationsService) {}

  @Get('reverse')
  reverseGeocode(@Query() query: ReverseGeocodeQueryDto) {
    return this.locationsService.reverseGeocode(
      query.latitude,
      query.longitude,
    );
  }
}
