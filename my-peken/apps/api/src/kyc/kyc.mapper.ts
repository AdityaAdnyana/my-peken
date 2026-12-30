import { toNumber } from '../common/utils/decimal.util.js';
import type { Prisma } from '../generated/prisma/client.js';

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
  user: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phone: true,
    },
  },
  store: {
    select: {
      id: true,
      name: true,
      slug: true,
      status: true,
    },
  },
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
