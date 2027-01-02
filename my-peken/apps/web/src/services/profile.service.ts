import { apiRequest } from "../lib/api";

export interface UserStoreSummary {
  id: string;
  name: string;
  slug: string;
  status: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  city: string | null;
  role: string;
  status: string;
  addressCount: number;
  store: UserStoreSummary | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  city?: string;
}

export const PROFILE_SWR_KEY = "my-profile";

export function fetchMyProfile() {
  return apiRequest<UserProfile>("/users/me");
}

export function updateMyProfile(payload: UpdateProfilePayload) {
  return apiRequest<UserProfile>("/users/me", {
    method: "PATCH",
    body: payload,
  });
}
