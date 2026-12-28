import {
  BadGatewayException,
  HttpException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { fetchWithTimeout } from '../../common/utils/http.util.js';

export interface ReverseGeocodeResult {
  latitude: number;
  longitude: number;
  shortAddress: string;
  displayName: string;
  address: {
    road: string | null;
    suburb: string | null;
    village: string | null;
    city: string | null;
    province: string | null;
    postalCode: string | null;
    country: string | null;
  };
}

interface NominatimAddressPayload {
  road?: string;
  suburb?: string;
  village?: string;
  city?: string;
  town?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country?: string;
}

interface NominatimReversePayload {
  display_name?: string;
  address?: NominatimAddressPayload;
  error?: string;
}

const NOMINATIM_REVERSE_URL = 'https://nominatim.openstreetmap.org/reverse';
const NOMINATIM_USER_AGENT = 'MyPeken/1.0';

@Injectable()
export class NominatimProvider {
  private readonly logger = new Logger(NominatimProvider.name);

  async reverseGeocode(
    latitude: number,
    longitude: number,
  ): Promise<ReverseGeocodeResult> {
    const url = new URL(NOMINATIM_REVERSE_URL);
    url.searchParams.set('format', 'jsonv2');
    url.searchParams.set('lat', String(latitude));
    url.searchParams.set('lon', String(longitude));
    url.searchParams.set('accept-language', 'id');

    try {
      const response = await fetchWithTimeout(url.toString(), {
        headers: {
          Accept: 'application/json',
          'Accept-Language': 'id',
          'User-Agent': NOMINATIM_USER_AGENT,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new NotFoundException(
            'Detail alamat untuk lokasi ini tidak ditemukan.',
          );
        }
        this.logger.error(
          `OpenStreetMap Nominatim merespons HTTP ${response.status}`,
        );
        throw new BadGatewayException(
          'Layanan OpenStreetMap Nominatim sedang bermasalah.',
        );
      }

      const payload = (await response.json()) as NominatimReversePayload;
      if (payload.error) {
        throw new NotFoundException(
          'Detail alamat untuk koordinat tersebut tidak ditemukan.',
        );
      }

      const address = payload.address ?? {};
      const city = address.city ?? address.town ?? address.county ?? null;
      const shortAddressParts = [
        address.road,
        address.suburb ?? address.village,
        city,
      ].filter(Boolean);
      const displayNameRaw = payload.display_name?.trim() ?? '';
      const shortAddress =
        shortAddressParts.length > 0
          ? shortAddressParts.join(', ')
          : displayNameRaw;

      if (!shortAddress) {
        throw new NotFoundException(
          'Detail alamat untuk lokasi ini tidak ditemukan.',
        );
      }

      return {
        latitude,
        longitude,
        shortAddress,
        displayName: displayNameRaw || shortAddress,
        address: {
          road: address.road ?? null,
          suburb: address.suburb ?? null,
          village: address.village ?? null,
          city,
          province: address.state ?? null,
          postalCode: address.postcode ?? null,
          country: address.country ?? null,
        },
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      this.logger.error(
        'Gagal menghubungi layanan OpenStreetMap Nominatim',
        error instanceof Error ? error.stack : String(error),
      );
      throw new BadGatewayException(
        'Layanan OpenStreetMap Nominatim tidak dapat dihubungi.',
      );
    }
  }
}
