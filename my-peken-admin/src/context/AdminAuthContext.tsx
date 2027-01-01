"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  ApiError,
  AUTH_CHANGE_EVENT,
  clearAdminSession,
  fetchAdminProfile,
  getStoredAdmin,
  getStoredToken,
  loginAdmin,
  saveAdminSession,
  type AdminProfile,
} from "@/lib/api";

interface AdminAuthValue {
  admin: AdminProfile | null;
  adminEmail: string;
  adminName: string;
  token: string;
  isLoggedIn: boolean;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [token, setToken] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const storedToken = getStoredToken();
      const storedAdmin = getStoredAdmin();

      if (!storedToken) {
        if (active) {
          setToken("");
          setAdmin(null);
          setReady(true);
        }
        return;
      }

      try {
        const profile = await fetchAdminProfile();
        if (!active) return;
        saveAdminSession(storedToken, profile);
        setToken(storedToken);
        setAdmin(profile);
        setReady(true);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 0 && storedAdmin) {
          setToken(storedToken);
          setAdmin(storedAdmin);
        } else {
          clearAdminSession();
          setToken("");
          setAdmin(null);
        }
        setReady(true);
      }
    };

    const syncFromStorage = () => {
      const currentToken = getStoredToken();
      const currentAdmin = getStoredAdmin();
      setToken(currentToken);
      setAdmin(currentToken ? currentAdmin : null);
    };

    void verifySession();
    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    return () => {
      active = false;
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage);
    };
  }, []);

  const login = async (email: string, password: string) => {
    const result = await loginAdmin(email, password);
    saveAdminSession(result.accessToken, result.admin);
    setToken(result.accessToken);
    setAdmin(result.admin);
    setReady(true);
  };

  const logout = () => {
    clearAdminSession();
    setToken("");
    setAdmin(null);
  };

  const adminEmail = admin?.email || "";
  const adminName = admin?.fullName || "Admin MyPeken";
  const isLoggedIn = Boolean(token && admin);

  return (
    <AdminAuthContext.Provider
      value={{ admin, adminEmail, adminName, token, isLoggedIn, ready, login, logout }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth harus dipakai di dalam AdminAuthProvider");
  }
  return ctx;
}
