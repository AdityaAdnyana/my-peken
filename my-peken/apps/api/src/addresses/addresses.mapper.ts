import { toNumber } from '../common/utils/decimal.util.js';
import type { SarbagitaCity } from '../common/utils/sarbagita.util.js';
import type { Prisma } from '../generated/prisma/client.js';
import type { CreateAddressDto } from './dto/create-address.dto.js';
import type { UpdateAddressDto } from './dto/update-address.dto.js';

export const ADDRESS_SELECT = {
  id: true,
  userId: true,
  label: true,
  recipientName: true,
  recipientPhone: true,
  streetAddress: true,
  district: true,
  city: true,
  province: true,
  postalCode: true,
  latitude: true,
  longitude: true,
  courierNote: true,
  isPrimary: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserAddressSelect;

export type AddressRow = Prisma.UserAddressGetPayload<{
  select: typeof ADDRESS_SELECT;
}>;

export function mapAddress(row: AddressRow) {
  return {
    ...row,
    latitude: toNumber(row.latitude),
    longitude: toNumber(row.longitude),
  };
}

export function buildAddressCreateData(
  userId: string,
  dto: CreateAddressDto,
  city: SarbagitaCity,
  province: string,
  isPrimary: boolean,
): Prisma.UserAddressUncheckedCreateInput {
  return {
    userId,
    label: dto.label?.trim() || null,
    recipientName: dto.recipientName.trim(),
    recipientPhone: dto.recipientPhone.trim(),
    streetAddress: dto.streetAddress.trim(),
    district: dto.district.trim(),
    city,
    province,
    postalCode: dto.postalCode.trim(),
    latitude: dto.latitude,
    longitude: dto.longitude,
    courierNote: dto.courierNote?.trim() || null,
    isPrimary,
  };
}

export function buildAddressUpdateData(
  dto: UpdateAddressDto,
  city: SarbagitaCity,
  province: string,
  isPrimary: boolean,
): Prisma.UserAddressUpdateInput {
  return {
    city,
    province,
    isPrimary,
    ...(dto.label !== undefined && { label: dto.label.trim() || null }),
    ...(dto.recipientName !== undefined && {
      recipientName: dto.recipientName.trim(),
    }),
    ...(dto.recipientPhone !== undefined && {
      recipientPhone: dto.recipientPhone.trim(),
    }),
    ...(dto.streetAddress !== undefined && {
      streetAddress: dto.streetAddress.trim(),
    }),
    ...(dto.district !== undefined && { district: dto.district.trim() }),
    ...(dto.postalCode !== undefined && { postalCode: dto.postalCode.trim() }),
    ...(dto.latitude !== undefined && { latitude: dto.latitude }),
    ...(dto.longitude !== undefined && { longitude: dto.longitude }),
    ...(dto.courierNote !== undefined && {
      courierNote: dto.courierNote.trim() || null,
    }),
  };
}

export function buildAddressWhere(
  userId: string,
  search?: string,
): Prisma.UserAddressWhereInput {
  const where: Prisma.UserAddressWhereInput = { userId };
  const keyword = search?.trim();

  if (keyword) {
    where.OR = [
      { label: { contains: keyword, mode: 'insensitive' } },
      { recipientName: { contains: keyword, mode: 'insensitive' } },
      { streetAddress: { contains: keyword, mode: 'insensitive' } },
      { district: { contains: keyword, mode: 'insensitive' } },
      { city: { contains: keyword, mode: 'insensitive' } },
    ];
  }

  return where;
}
