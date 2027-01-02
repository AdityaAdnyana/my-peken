export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export const TOKEN_STORAGE_KEY = "mypeken_admin_token";
export const ADMIN_STORAGE_KEY = "mypeken_admin_profile";
export const AUTH_CHANGE_EVENT = "mypeken-admin-auth";

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface LoginAdminResponse {
  accessToken: string;
  admin: AdminProfile;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

export function getStoredAdmin(): AdminProfile | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AdminProfile;
  } catch {
    return null;
  }
}

export function saveAdminSession(token: string, admin: AdminProfile): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(admin));
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function clearAdminSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(ADMIN_STORAGE_KEY);
  window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
}

export function resolveAssetUrl(path: string): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

function buildUrl(
  path: string,
  query?: Record<string, string | number | undefined>,
): string {
  const base = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return base;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
}

function parseErrorMessage(payload: unknown, fallback: string): string {
  if (typeof payload === "object" && payload !== null && "message" in payload) {
    const msg = (payload as { message: unknown }).message;
    if (Array.isArray(msg)) return msg.join(" ");
    if (typeof msg === "string" && msg.trim()) return msg;
  }
  return fallback;
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
  query?: Record<string, string | number | undefined>;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", body, auth = true, query } = options;
  const headers: Record<string, string> = {};

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = getStoredToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      0,
      "Tidak dapat terhubung ke layanan. Silakan coba beberapa saat lagi.",
    );
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearAdminSession();
    }
    const fallback =
      response.status === 429
        ? "Terlalu banyak percobaan. Coba lagi beberapa saat."
        : "Permintaan gagal diproses. Silakan coba lagi.";
    throw new ApiError(response.status, parseErrorMessage(payload, fallback));
  }

  return payload as T;
}

export function loginAdmin(email: string, password: string) {
  return apiRequest<LoginAdminResponse>("/admin-auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function fetchAdminProfile() {
  return apiRequest<AdminProfile>("/admin-auth/me");
}
