import { PengajuanToko, StatusKyc, WilayahSarbagita } from "@/data/types";
import { apiRequest } from "./api";

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface KycCounts {
  pending: number;
  approved: number;
  rejected: number;
  total: number;
}

export interface ModerationCounts {
  total: number;
  active: number;
  suspendedTemporary: number;
  suspendedPermanent: number;
  suspended: number;
}

export interface DashboardSummary {
  kyc: KycCounts;
  users: ModerationCounts;
  stores: ModerationCounts;
  totalSuspended: number;
}

interface ApiKycSubmission {
  id: string;
  storeName: string;
  ownerName: string;
  phone: string;
  description: string;
  nik: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  province: string;
  city: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  isInSarbagita: boolean;
  logoUrl: string;
  ktpUrl: string;
  selfieKtpUrl: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  rejectionReason: string | null;
  createdAt: string;
}

interface ApiKycListResponse {
  data: ApiKycSubmission[];
  meta: PaginationMeta;
  counts: KycCounts;
}

export interface KycListResult {
  data: PengajuanToko[];
  meta: PaginationMeta;
  counts: KycCounts;
}

export interface KycListQuery {
  status?: "semua" | StatusKyc;
  city?: "semua" | WilayahSarbagita;
  search?: string;
  page?: number;
  limit?: number;
}

const STATUS_TO_UI: Record<ApiKycSubmission["status"], StatusKyc> = {
  PENDING: "menunggu",
  APPROVED: "disetujui",
  REJECTED: "ditolak",
};

const STATUS_TO_API: Record<StatusKyc, ApiKycSubmission["status"]> = {
  menunggu: "PENDING",
  disetujui: "APPROVED",
  ditolak: "REJECTED",
};

const SARBAGITA_SET = new Set<string>(["Denpasar", "Badung", "Gianyar", "Tabanan"]);

export function toWilayahSarbagita(city: string | null | undefined): WilayahSarbagita {
  if (city && SARBAGITA_SET.has(city)) return city as WilayahSarbagita;
  return "Denpasar";
}

export function formatTanggalId(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function mapApiKyc(row: ApiKycSubmission): PengajuanToko {
  const koordinat =
    row.latitude !== null && row.longitude !== null
      ? `${row.latitude}, ${row.longitude}`
      : "Belum diatur";

  return {
    id: row.id,
    namaToko: row.storeName,
    pemilik: row.ownerName,
    noWa: row.phone,
    deskripsi: row.description,
    nik: row.nik,
    namaBank: row.bankName,
    noRekening: row.bankAccountNumber,
    namaRekening: row.bankAccountHolder,
    provinsi: row.province,
    kabupaten: toWilayahSarbagita(row.city),
    alamatLengkap: row.address,
    koordinat,
    dalamSarbagita: row.isInSarbagita,
    logoFile: row.logoUrl,
    fotoKtpFile: row.ktpUrl,
    selfieKtpFile: row.selfieKtpUrl,
    tanggalDaftar: formatTanggalId(row.createdAt),
    status: STATUS_TO_UI[row.status],
    alasanPenolakan: row.rejectionReason || undefined,
  };
}

export function fetchDashboardSummary() {
  return apiRequest<DashboardSummary>("/master-data/summary");
}

export async function fetchKycList(params: KycListQuery = {}): Promise<KycListResult> {
  const res = await apiRequest<ApiKycListResponse>("/kyc", {
    query: {
      status: params.status && params.status !== "semua" ? STATUS_TO_API[params.status] : undefined,
      city: params.city && params.city !== "semua" ? params.city : undefined,
      search: params.search?.trim() || undefined,
      page: params.page ?? 1,
      limit: params.limit ?? 10,
    },
  });

  return {
    data: res.data.map(mapApiKyc),
    meta: res.meta,
    counts: res.counts,
  };
}

export async function approveKyc(id: string): Promise<PengajuanToko> {
  const res = await apiRequest<ApiKycSubmission>(`/kyc/${id}/approve`, {
    method: "PATCH",
  });
  return mapApiKyc(res);
}

export async function rejectKyc(id: string, reason: string): Promise<PengajuanToko> {
  const res = await apiRequest<ApiKycSubmission>(`/kyc/${id}/reject`, {
    method: "PATCH",
    body: { reason },
  });
  return mapApiKyc(res);
}
