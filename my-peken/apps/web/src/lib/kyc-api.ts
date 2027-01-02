const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

const USER_ID_KEY = "mypeken_user_id";
const USER_OBJ_KEY = "mypeken_user";
const AUTH_REQUIRED_MSG =
  "Silakan masuk ke akun Anda terlebih dahulu untuk melanjutkan.";
const NETWORK_ERROR_MSG =
  "Tidak dapat terhubung ke layanan. Periksa koneksi internet Anda lalu coba lagi.";
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type SellerKycStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface SellerKycSubmission {
  id: string;
  userId: string;
  storeId: string | null;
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
  logoUrl: string;
  ktpUrl: string;
  selfieKtpUrl: string;
  status: SellerKycStatus;
  rejectionReason: string | null;
  createdAt: string;
}

export interface SellerKycMeResponse {
  submitted: boolean;
  submission: SellerKycSubmission | null;
}

export interface KycSubmitPayload {
  storeName: string;
  phone: string;
  description: string;
  nik: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  province: string;
  city: string;
  address: string;
  logoToko: File;
  fotoKtp: File;
  selfieKtp: File;
}

export class KycApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const CITY_MAP: Record<string, string> = {
  denpasar: "Denpasar",
  badung: "Badung",
  gianyar: "Gianyar",
  tabanan: "Tabanan",
};

export function normalizeSarbagitaCity(value: string): string {
  const key = value.trim().toLowerCase();
  return CITY_MAP[key] || value.trim();
}

export function resolveSellerUserId(): string {
  if (typeof window !== "undefined") {
    const queryId = new URLSearchParams(window.location.search).get("userId")?.trim();
    if (queryId && UUID_RE.test(queryId)) {
      localStorage.setItem(USER_ID_KEY, queryId);
      return queryId;
    }

    const storedId = localStorage.getItem(USER_ID_KEY)?.trim();
    if (storedId && UUID_RE.test(storedId)) return storedId;

    const rawUser = localStorage.getItem(USER_OBJ_KEY);
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser) as { id?: string };
        if (parsed.id && UUID_RE.test(parsed.id)) return parsed.id;
      } catch {
      }
    }
  }

  const devId = process.env.NEXT_PUBLIC_DEV_USER_ID?.trim() || "";
  return UUID_RE.test(devId) ? devId : "";
}

function parseErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "object" && payload !== null && "message" in payload) {
    const msg = (payload as { message: unknown }).message;
    if (Array.isArray(msg)) return msg.join(" ");
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

async function parseJsonSafe(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function submitSellerKyc(
  payload: KycSubmitPayload,
): Promise<SellerKycSubmission> {
  const userId = resolveSellerUserId();
  if (!userId) {
    throw new KycApiError(401, AUTH_REQUIRED_MSG);
  }

  const formData = new FormData();
  formData.append("storeName", payload.storeName.trim());
  formData.append("phone", payload.phone.trim());
  formData.append("description", payload.description.trim());
  formData.append("nik", payload.nik.trim());
  formData.append("bankName", payload.bankName.trim());
  formData.append("bankAccountNumber", payload.bankAccountNumber.trim());
  formData.append("bankAccountHolder", payload.bankAccountHolder.trim());
  formData.append("province", payload.province.trim());
  formData.append("city", normalizeSarbagitaCity(payload.city));
  formData.append("address", payload.address.trim());
  formData.append("logoToko", payload.logoToko);
  formData.append("fotoKtp", payload.fotoKtp);
  formData.append("selfieKtp", payload.selfieKtp);

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/kyc`, {
      method: "POST",
      headers: { "x-user-id": userId },
      body: formData,
    });
  } catch {
    throw new KycApiError(0, NETWORK_ERROR_MSG);
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new KycApiError(
      response.status,
      parseErrorMessage(data, "Pengajuan KYC gagal diproses. Silakan coba lagi."),
    );
  }
  return data as SellerKycSubmission;
}

export async function fetchMyKycStatus(): Promise<SellerKycMeResponse> {
  const userId = resolveSellerUserId();
  if (!userId) {
    throw new KycApiError(401, AUTH_REQUIRED_MSG);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/kyc/me`, {
      method: "GET",
      headers: { "x-user-id": userId },
      cache: "no-store",
    });
  } catch {
    throw new KycApiError(0, NETWORK_ERROR_MSG);
  }

  const data = await parseJsonSafe(response);
  if (!response.ok) {
    throw new KycApiError(
      response.status,
      parseErrorMessage(data, "Gagal memuat status KYC. Silakan coba lagi."),
    );
  }
  return data as SellerKycMeResponse;
}
