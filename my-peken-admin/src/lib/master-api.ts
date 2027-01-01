import {
  DataPengguna,
  DataToko,
  StatusModerasi,
  WilayahSarbagita,
} from "@/data/types";
import {
  formatTanggalId,
  toWilayahSarbagita,
  type ModerationCounts,
  type PaginationMeta,
} from "./admin-api";
import { apiRequest } from "./api";

type ApiModerationStatus =
  | "ACTIVE"
  | "SUSPENDED_TEMPORARY"
  | "SUSPENDED_PERMANENT";

interface ApiMasterUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  city: string | null;
  role: string;
  hasStore: boolean;
  storeCount: number;
  status: ApiModerationStatus;
  suspendedUntil: string | null;
  suspendReason: string | null;
  createdAt: string;
}

interface ApiMasterStore {
  id: string;
  ownerId: string;
  name: string;
  slug: string;
  ownerName: string;
  city: string;
  isActive: boolean;
  productCount: number;
  status: ApiModerationStatus;
  suspendedUntil: string | null;
  suspendReason: string | null;
  createdAt: string;
}

interface ApiListResponse<T> {
  data: T[];
  meta: PaginationMeta;
  counts: ModerationCounts;
}

export interface MasterListQuery {
  status?: "semua" | "aktif" | "suspended";
  city?: "semua" | WilayahSarbagita;
  search?: string;
  page?: number;
  limit?: number;
}

export interface MasterListResult<T> {
  data: T[];
  meta: PaginationMeta;
  counts: ModerationCounts;
}

const STATUS_MAP: Record<ApiModerationStatus, StatusModerasi> = {
  ACTIVE: "aktif",
  SUSPENDED_TEMPORARY: "suspended_sementara",
  SUSPENDED_PERMANENT: "suspended_permanen",
};

function formatDurasiSuspend(
  status: ApiModerationStatus,
  suspendedUntil: string | null,
): string | undefined {
  if (status === "ACTIVE") return undefined;
  if (status === "SUSPENDED_PERMANENT") return "Permanen";
  if (!suspendedUntil) return "Sementara";
  const diffMs = new Date(suspendedUntil).getTime() - Date.now();
  const daysLeft = Math.max(1, Math.ceil(diffMs / 86_400_000));
  return `${daysLeft} Hari`;
}

function mapApiUser(row: ApiMasterUser): DataPengguna {
  return {
    id: row.id,
    nama: row.fullName,
    email: row.email,
    noWa: row.phone || "-",
    kabupaten: toWilayahSarbagita(row.city),
    punyaToko: row.hasStore,
    tanggalGabung: formatTanggalId(row.createdAt),
    status: STATUS_MAP[row.status],
    durasiSuspend: formatDurasiSuspend(row.status, row.suspendedUntil),
    alasanSuspend: row.suspendReason || undefined,
  };
}

function mapApiStore(row: ApiMasterStore): DataToko {
  return {
    id: row.id,
    namaToko: row.name,
    pemilik: row.ownerName,
    kabupaten: toWilayahSarbagita(row.city),
    totalProduk: row.productCount,
    pesananBerjalan: 0,
    status: STATUS_MAP[row.status],
    durasiSuspend: formatDurasiSuspend(row.status, row.suspendedUntil),
    alasanSuspend: row.suspendReason || undefined,
  };
}

function buildMasterQuery(params: MasterListQuery) {
  const apiStatus =
    params.status === "aktif"
      ? "ACTIVE"
      : params.status === "suspended"
        ? "SUSPENDED"
        : undefined;
  return {
    status: apiStatus,
    city: params.city && params.city !== "semua" ? params.city : undefined,
    search: params.search?.trim() || undefined,
    page: params.page ?? 1,
    limit: params.limit ?? 10,
  };
}

export async function fetchMasterUsers(
  params: MasterListQuery = {},
): Promise<MasterListResult<DataPengguna>> {
  const res = await apiRequest<ApiListResponse<ApiMasterUser>>(
    "/master-data/users",
    { query: buildMasterQuery(params) },
  );
  return { data: res.data.map(mapApiUser), meta: res.meta, counts: res.counts };
}

export async function fetchMasterStores(
  params: MasterListQuery = {},
): Promise<MasterListResult<DataToko>> {
  const res = await apiRequest<ApiListResponse<ApiMasterStore>>(
    "/master-data/stores",
    { query: buildMasterQuery(params) },
  );
  return { data: res.data.map(mapApiStore), meta: res.meta, counts: res.counts };
}

export async function suspendMasterEntity(
  jenis: "pengguna" | "toko",
  id: string,
  tipe: "suspended_sementara" | "suspended_permanen",
  durasiLabel: string,
  alasan: string,
) {
  const segment = jenis === "pengguna" ? "users" : "stores";
  const isTemp = tipe === "suspended_sementara";
  const parsedDays = Number.parseInt(durasiLabel, 10);
  const body = isTemp
    ? {
        type: "SUSPENDED_TEMPORARY",
        durationDays: Number.isFinite(parsedDays) && parsedDays > 0 ? parsedDays : 7,
        reason: alasan,
      }
    : { type: "SUSPENDED_PERMANENT", reason: alasan };

  return apiRequest(`/master-data/${segment}/${id}/suspend`, {
    method: "PATCH",
    body,
  });
}

export function activateMasterEntity(jenis: "pengguna" | "toko", id: string) {
  const segment = jenis === "pengguna" ? "users" : "stores";
  return apiRequest(`/master-data/${segment}/${id}/activate`, {
    method: "PATCH",
  });
}

export function deleteMasterEntity(jenis: "pengguna" | "toko", id: string) {
  const segment = jenis === "pengguna" ? "users" : "stores";
  return apiRequest<{ deleted: boolean; id: string }>(
    `/master-data/${segment}/${id}`,
    { method: "DELETE" },
  );
}
