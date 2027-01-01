"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSWRConfig } from "swr";
import { useAuth } from "../context/auth-context";

export function useLogout() {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { logout } = useAuth();

  return useCallback(() => {
    void mutate(() => true, undefined, { revalidate: false });
    logout();
    router.push("/login");
  }, [mutate, logout, router]);
}
