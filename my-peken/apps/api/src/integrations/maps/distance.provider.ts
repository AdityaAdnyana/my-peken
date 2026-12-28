import { Injectable } from '@nestjs/common';
import {
  calculateHaversineDistanceKm,
  type Coordinates,
} from '../../common/utils/geo.util.js';

export interface DistanceDestination {
  id: string;
  coordinates: Coordinates;
}

@Injectable()
export class DistanceProvider {
  calculateDistancesKm(
    origin: Coordinates,
    destinations: DistanceDestination[],
  ): Map<string, number> {
    const result = new Map<string, number>();

    for (const destination of destinations) {
      result.set(
        destination.id,
        calculateHaversineDistanceKm(origin, destination.coordinates),
      );
    }

    return result;
  }
}
