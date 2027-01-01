import { BadRequestException } from '@nestjs/common';

export const SARBAGITA_CITIES = [
  'Denpasar',
  'Badung',
  'Gianyar',
  'Tabanan',
] as const;

export type SarbagitaCity = (typeof SARBAGITA_CITIES)[number];

export const SARBAGITA_BOUNDS = {
  minLat: -8.86,
  maxLat: -8.18,
  minLng: 114.9,
  maxLng: 115.43,
} as const;

export const INDONESIA_PHONE_REGEX = /^(\+62|62|0)8[1-9][0-9]{7,11}$/;

export function normalizeSarbagitaCity(city: string): SarbagitaCity | null {
  const cleaned = city
    .trim()
    .toLowerCase()
    .replace(/^(kota|kab\.?|kabupaten)\s+/, '');

  return (
    SARBAGITA_CITIES.find((item) => item.toLowerCase() === cleaned) ?? null
  );
}

export function isWithinSarbagitaBounds(
  latitude: number,
  longitude: number,
): boolean {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= SARBAGITA_BOUNDS.minLat &&
    latitude <= SARBAGITA_BOUNDS.maxLat &&
    longitude >= SARBAGITA_BOUNDS.minLng &&
    longitude <= SARBAGITA_BOUNDS.maxLng
  );
}

export function isBaliProvince(province: string): boolean {
  return province.trim().toLowerCase().includes('bali');
}

export function assertSarbagitaLocation(params: {
  city: string;
  province: string;
  latitude: number;
  longitude: number;
}): SarbagitaCity {
  if (!isBaliProvince(params.province)) {
    throw new BadRequestException(
      'Alamat harus berada di Provinsi Bali (wilayah Sarbagita).',
    );
  }

  const normalizedCity = normalizeSarbagitaCity(params.city);
  if (!normalizedCity) {
    throw new BadRequestException(
      'Kabupaten/kota harus termasuk wilayah Sarbagita (Denpasar, Badung, Gianyar, Tabanan).',
    );
  }

  if (!isWithinSarbagitaBounds(params.latitude, params.longitude)) {
    throw new BadRequestException(
      'Titik koordinat berada di luar jangkauan layanan Sarbagita.',
    );
  }

  return normalizedCity;
}
