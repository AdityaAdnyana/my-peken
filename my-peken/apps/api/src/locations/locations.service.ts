import { BadRequestException, Injectable } from '@nestjs/common';
import { toNumber, type NumericLike } from '../common/utils/decimal.util.js';
import type { Coordinates } from '../common/utils/geo.util.js';
import {
  DistanceProvider,
  type DistanceDestination,
} from '../integrations/maps/distance.provider.js';
import {
  NominatimProvider,
  type ReverseGeocodeResult,
} from '../integrations/maps/nominatim.provider.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface ResolvedOrigin extends Coordinates {
  source: 'gps' | 'primary_address';
  addressId?: string;
}

export interface LocationMeta {
  source: ResolvedOrigin['source'];
  latitude: number;
  longitude: number;
  addressId: string | null;
}

export interface LocationPoint {
  id: string;
  latitude: NumericLike;
  longitude: NumericLike;
}

export function formatLocationMeta(
  origin: ResolvedOrigin | null,
): LocationMeta | null {
  if (!origin) {
    return null;
  }

  return {
    source: origin.source,
    latitude: origin.latitude,
    longitude: origin.longitude,
    addressId: origin.addressId ?? null,
  };
}

@Injectable()
export class LocationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly nominatimProvider: NominatimProvider,
    private readonly distanceProvider: DistanceProvider,
  ) {}

  reverseGeocode(
    latitude: number,
    longitude: number,
  ): Promise<ReverseGeocodeResult> {
    return this.nominatimProvider.reverseGeocode(latitude, longitude);
  }

  async resolveOriginCoordinates(
    latitude?: number,
    longitude?: number,
    userId?: string,
  ): Promise<ResolvedOrigin | null> {
    const hasLatitude = latitude !== undefined;
    const hasLongitude = longitude !== undefined;

    if (hasLatitude !== hasLongitude) {
      throw new BadRequestException(
        'Parameter latitude dan longitude harus dikirim bersamaan.',
      );
    }

    if (
      hasLatitude &&
      hasLongitude &&
      Number.isFinite(latitude) &&
      Number.isFinite(longitude)
    ) {
      return { latitude, longitude, source: 'gps' };
    }

    if (!userId) {
      return null;
    }

    const primaryAddress = await this.prisma.userAddress.findFirst({
      where: { userId, isPrimary: true },
      select: {
        id: true,
        latitude: true,
        longitude: true,
      },
    });

    if (!primaryAddress) {
      return null;
    }

    return {
      latitude: toNumber(primaryAddress.latitude),
      longitude: toNumber(primaryAddress.longitude),
      source: 'primary_address',
      addressId: primaryAddress.id,
    };
  }

  calculateDistancesKm(
    origin: Coordinates,
    destinations: readonly LocationPoint[],
  ): Map<string, number> {
    const uniqueDestinations = new Map<string, DistanceDestination>();

    for (const destination of destinations) {
      if (!uniqueDestinations.has(destination.id)) {
        uniqueDestinations.set(destination.id, {
          id: destination.id,
          coordinates: {
            latitude: toNumber(destination.latitude),
            longitude: toNumber(destination.longitude),
          },
        });
      }
    }

    if (uniqueDestinations.size === 0) {
      return new Map<string, number>();
    }

    return this.distanceProvider.calculateDistancesKm(
      { latitude: origin.latitude, longitude: origin.longitude },
      Array.from(uniqueDestinations.values()),
    );
  }
}
