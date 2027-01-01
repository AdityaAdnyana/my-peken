import { Injectable } from '@nestjs/common';
import { toNumber } from '../common/utils/decimal.util.js';
import type { Coordinates } from '../common/utils/geo.util.js';
import {
  NominatimProvider,
  type ReverseGeocodeResult,
} from '../integrations/maps/nominatim.provider.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface ResolvedOrigin extends Coordinates {
  source: 'gps' | 'primary_address';
  addressId?: string;
}

@Injectable()
export class LocationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly nominatimProvider: NominatimProvider,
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
    if (
      latitude !== undefined &&
      longitude !== undefined &&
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
}
