import { Module } from '@nestjs/common';
import { DistanceProvider } from './maps/distance.provider.js';
import { NominatimProvider } from './maps/nominatim.provider.js';

@Module({
  providers: [DistanceProvider, NominatimProvider],
  exports: [DistanceProvider, NominatimProvider],
})
export class IntegrationsModule {}
