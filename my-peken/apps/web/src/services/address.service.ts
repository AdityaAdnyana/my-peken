import { apiRequest } from "../lib/api";

export const SARBAGITA_CITIES = [
  "Denpasar",
  "Badung",
  "Gianyar",
  "Tabanan",
] as const;

export type SarbagitaCity = (typeof SARBAGITA_CITIES)[number];

export const SARBAGITA_PROVINCE = "Provinsi Bali";

export const SARBAGITA_BOUNDS = {
  minLat: -8.86,
  maxLat: -8.18,
  minLng: 114.9,
  maxLng: 115.43,
} as const;

export const INDONESIA_PHONE_REGEX = /^(\+62|62|0)8[1-9][0-9]{7,11}$/;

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

export function normalizeSarbagitaCity(city: string): SarbagitaCity | null {
  const cleaned = city
    .trim()
    .toLowerCase()
    .replace(/^(kota|kab\.?|kabupaten)\s+/, "");

  return (
    SARBAGITA_CITIES.find((item) => item.toLowerCase() === cleaned) ?? null
  );
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string | null;
  recipientName: string;
  recipientPhone: string;
  streetAddress: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  courierNote: string | null;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddressPayload {
  label?: string;
  recipientName: string;
  recipientPhone: string;
  streetAddress: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  latitude: number;
  longitude: number;
  courierNote?: string;
  isPrimary?: boolean;
}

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

export const addressesSwrKey = (search = "") =>
  ["my-addresses", search] as const;

export function formatFullAddress(address: UserAddress): string {
  return `${address.streetAddress}, ${address.district}, ${address.city}, ${address.province} ${address.postalCode}`;
}

export function fetchMyAddresses(search?: string) {
  return apiRequest<UserAddress[]>("/addresses", {
    query: search?.trim() ? { search: search.trim() } : undefined,
  });
}

export function createAddress(payload: AddressPayload) {
  return apiRequest<UserAddress>("/addresses", {
    method: "POST",
    body: payload,
  });
}

export function updateAddress(id: string, payload: Partial<AddressPayload>) {
  return apiRequest<UserAddress>(`/addresses/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
}

export function setPrimaryAddress(id: string) {
  return apiRequest<UserAddress>(`/addresses/${encodeURIComponent(id)}/primary`, {
    method: "PATCH",
  });
}

export function deleteAddress(id: string) {
  return apiRequest<void>(`/addresses/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function reverseGeocodeCoords(latitude: number, longitude: number) {
  return apiRequest<ReverseGeocodeResult>("/locations/reverse", {
    auth: false,
    query: { latitude, longitude },
  });
}
