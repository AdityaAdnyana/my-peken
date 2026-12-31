import { toNumber } from '../common/utils/decimal.util.js';
import {
  KycStatus,
  ModerationStatus,
  type Prisma,
} from '../generated/prisma/client.js';
import {
  SARBAGITA_CITIES,
  type CreateKycDto,
} from './dto/create-kyc.dto.js';
import type { QueryKycDto } from './dto/query-kyc.dto.js';

export const KYC_APPROVE_SELECT = {
  id: true,
  userId: true,
  storeName: true,
  description: true,
  logoUrl: true,
  address: true,
  city: true,
  province: true,
  latitude: true,
  longitude: true,
  status: true,
} satisfies Prisma.KycSubmissionSelect;

export type KycApproveRow = Prisma.KycSubmissionGetPayload<{
  select: typeof KYC_APPROVE_SELECT;
}>;

export const KYC_SELECT = {
  id: true,
  userId: true,
  storeId: true,
  storeName: true,
  phone: true,
  description: true,
  nik: true,
  bankName: true,
  bankAccountNumber: true,
  bankAccountHolder: true,
  province: true,
  city: true,
  address: true,
  latitude: true,
  longitude: true,
  isInSarbagita: true,
  logoUrl: true,
  ktpUrl: true,
  selfieKtpUrl: true,
  status: true,
  rejectionReason: true,
  reviewedById: true,
  reviewedAt: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, fullName: true, email: true, phone: true } },
  store: { select: { id: true, name: true, slug: true, status: true } },
} satisfies Prisma.KycSubmissionSelect;

export type KycRow = Prisma.KycSubmissionGetPayload<{
  select: typeof KYC_SELECT;
}>;

export function mapKycSubmission(row: KycRow) {
  return {
    id: row.id,
    userId: row.userId,
    storeId: row.storeId,
    storeName: row.storeName,
    ownerName: row.user.fullName,
    ownerEmail: row.user.email,
    phone: row.phone,
    description: row.description,
    nik: row.nik,
    bankName: row.bankName,
    bankAccountNumber: row.bankAccountNumber,
    bankAccountHolder: row.bankAccountHolder,
    province: row.province,
    city: row.city,
    address: row.address,
    latitude: row.latitude ? toNumber(row.latitude) : null,
    longitude: row.longitude ? toNumber(row.longitude) : null,
    isInSarbagita: row.isInSarbagita,
    logoUrl: row.logoUrl,
    ktpUrl: row.ktpUrl,
    selfieKtpUrl: row.selfieKtpUrl,
    status: row.status,
    rejectionReason: row.rejectionReason,
    reviewedById: row.reviewedById,
    reviewedAt: row.reviewedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    store: row.store,
  };
}

export function buildCreateKycData(
  userId: string,
  dto: CreateKycDto,
  urls: { logoUrl: string; ktpUrl: string; selfieKtpUrl: string },
): Prisma.KycSubmissionUncheckedCreateInput {
  return {
    userId,
    storeName: dto.storeName.trim(),
    phone: dto.phone.trim(),
    description: dto.description.trim(),
    nik: dto.nik.trim(),
    bankName: dto.bankName.trim(),
    bankAccountNumber: dto.bankAccountNumber.trim(),
    bankAccountHolder: dto.bankAccountHolder.trim(),
    province: dto.province?.trim() || 'Provinsi Bali',
    city: dto.city,
    address: dto.address.trim(),
    latitude: dto.latitude ?? null,
    longitude: dto.longitude ?? null,
    isInSarbagita: SARBAGITA_CITIES.includes(dto.city),
    logoUrl: urls.logoUrl,
    ktpUrl: urls.ktpUrl,
    selfieKtpUrl: urls.selfieKtpUrl,
    status: KycStatus.PENDING,
  };
}

export function buildApprovedStoreData(
  kyc: KycApproveRow,
  slug: string,
): Prisma.StoreUncheckedCreateInput {
  return {
    ownerId: kyc.userId,
    name: kyc.storeName,
    slug,
    description: kyc.description,
    logoUrl: kyc.logoUrl,
    processTimeEstimate: '1-2 hari',
    originAddress: kyc.address,
    city: kyc.city,
    province: kyc.province,
    latitude: kyc.latitude ?? -8.6705,
    longitude: kyc.longitude ?? 115.2126,
    isActive: true,
    status: ModerationStatus.ACTIVE,
  };
}

export function buildKycWhere(
  query: QueryKycDto,
  includeStatus: boolean,
): Prisma.KycSubmissionWhereInput {
  const where: Prisma.KycSubmissionWhereInput = {};
  if (includeStatus && query.status) where.status = query.status;
  if (query.city) where.city = query.city;
  const keyword = query.search?.trim();
  if (keyword) {
    where.OR = [
      { storeName: { contains: keyword, mode: 'insensitive' } },
      { nik: { contains: keyword } },
      { user: { fullName: { contains: keyword, mode: 'insensitive' } } },
    ];
  }
  return where;
}

export function formatKycCounts(
  groups: Array<{ status: KycStatus; _count: { _all: number } }>,
) {
  const counts = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const item of groups) {
    const n = item._count._all;
    counts.total += n;
    if (item.status === KycStatus.PENDING) counts.pending = n;
    if (item.status === KycStatus.APPROVED) counts.approved = n;
    if (item.status === KycStatus.REJECTED) counts.rejected = n;
  }
  return counts;
}

export function slugifyStoreName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'toko-mypeken';
}
