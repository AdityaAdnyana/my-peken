import {
  ModerationStatus,
  UserRole,
  type Prisma,
} from '../generated/prisma/client.js';
import type {
  MasterStatusFilter,
  QueryMasterDataDto,
  QueryUsersDto,
} from './dto/query-master-data.dto.js';
import type { SuspendEntityDto } from './dto/suspend-entity.dto.js';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export const MASTER_USER_SELECT = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  city: true,
  role: true,
  status: true,
  suspendedUntil: true,
  suspendReason: true,
  createdAt: true,
  updatedAt: true,
  _count: { select: { stores: true } },
} satisfies Prisma.UserSelect;

export type MasterUserRow = Prisma.UserGetPayload<{
  select: typeof MASTER_USER_SELECT;
}>;

export const MASTER_STORE_SELECT = {
  id: true,
  ownerId: true,
  name: true,
  slug: true,
  logoUrl: true,
  city: true,
  province: true,
  originAddress: true,
  isActive: true,
  status: true,
  suspendedUntil: true,
  suspendReason: true,
  createdAt: true,
  updatedAt: true,
  owner: { select: { id: true, fullName: true, email: true, phone: true } },
  _count: { select: { products: true } },
} satisfies Prisma.StoreSelect;

export type MasterStoreRow = Prisma.StoreGetPayload<{
  select: typeof MASTER_STORE_SELECT;
}>;

export function mapMasterUser(row: MasterUserRow) {
  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email,
    phone: row.phone,
    city: row.city,
    role: row.role,
    hasStore: row._count.stores > 0,
    storeCount: row._count.stores,
    status: row.status,
    suspendedUntil: row.suspendedUntil,
    suspendReason: row.suspendReason,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function mapMasterStore(row: MasterStoreRow) {
  return {
    id: row.id,
    ownerId: row.ownerId,
    name: row.name,
    slug: row.slug,
    logoUrl: row.logoUrl,
    ownerName: row.owner.fullName,
    ownerEmail: row.owner.email,
    ownerPhone: row.owner.phone,
    city: row.city,
    province: row.province,
    originAddress: row.originAddress,
    isActive: row.isActive,
    productCount: row._count.products,
    status: row.status,
    suspendedUntil: row.suspendedUntil,
    suspendReason: row.suspendReason,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function resolveStatusFilter(
  status?: MasterStatusFilter,
): Prisma.EnumModerationStatusFilter | ModerationStatus | undefined {
  if (!status) return undefined;
  if (status === 'SUSPENDED') {
    return {
      in: [
        ModerationStatus.SUSPENDED_TEMPORARY,
        ModerationStatus.SUSPENDED_PERMANENT,
      ],
    };
  }
  return status;
}

export function buildUserWhere(
  query: QueryUsersDto,
  includeStatus: boolean,
): Prisma.UserWhereInput {
  const where: Prisma.UserWhereInput = {
    role: query.role ?? { not: UserRole.ADMIN },
  };
  if (includeStatus) {
    const statusFilter = resolveStatusFilter(query.status);
    if (statusFilter) where.status = statusFilter;
  }
  if (query.city) where.city = query.city;
  const keyword = query.search?.trim();
  if (keyword) {
    where.OR = [
      { fullName: { contains: keyword, mode: 'insensitive' } },
      { email: { contains: keyword, mode: 'insensitive' } },
      { phone: { contains: keyword } },
    ];
  }
  return where;
}

export function buildStoreWhere(
  query: QueryMasterDataDto,
  includeStatus: boolean,
): Prisma.StoreWhereInput {
  const where: Prisma.StoreWhereInput = {};
  if (includeStatus) {
    const statusFilter = resolveStatusFilter(query.status);
    if (statusFilter) where.status = statusFilter;
  }
  if (query.city) where.city = query.city;
  const keyword = query.search?.trim();
  if (keyword) {
    where.OR = [
      { name: { contains: keyword, mode: 'insensitive' } },
      { owner: { fullName: { contains: keyword, mode: 'insensitive' } } },
      { owner: { email: { contains: keyword, mode: 'insensitive' } } },
    ];
  }
  return where;
}

export function buildSuspendPayload(dto: SuspendEntityDto) {
  const isTemporary = dto.type === ModerationStatus.SUSPENDED_TEMPORARY;
  const suspendedUntil =
    isTemporary && dto.durationDays
      ? new Date(Date.now() + dto.durationDays * DAY_IN_MS)
      : null;

  return {
    status: dto.type,
    suspendedUntil,
    suspendReason: dto.reason.trim(),
  };
}

export function formatModerationCounts(
  groups: Array<{ status: ModerationStatus; _count: { _all: number } }>,
) {
  const counts = {
    total: 0,
    active: 0,
    suspendedTemporary: 0,
    suspendedPermanent: 0,
    suspended: 0,
  };
  for (const item of groups) {
    const n = item._count._all;
    counts.total += n;
    if (item.status === ModerationStatus.ACTIVE) counts.active = n;
    if (item.status === ModerationStatus.SUSPENDED_TEMPORARY) {
      counts.suspendedTemporary = n;
      counts.suspended += n;
    }
    if (item.status === ModerationStatus.SUSPENDED_PERMANENT) {
      counts.suspendedPermanent = n;
      counts.suspended += n;
    }
  }
  return counts;
}
