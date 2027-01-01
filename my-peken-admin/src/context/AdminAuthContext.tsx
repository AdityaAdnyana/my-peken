"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "mypeken_admin_email";
const AUTH_EVENT = "mypeken-admin-auth";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(AUTH_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(AUTH_EVENT, callback);
  };
}

function getSnapshot() {
  return sessionStorage.getItem(STORAGE_KEY) || "";
}

function getServerSnapshot() {
  return null;
}

interface AdminAuthValue {
  adminEmail: string;
  isLoggedIn: boolean;
  ready: boolean;
  login: (email: string) => void;
  logout: () => void;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = snapshot !== null;
  const adminEmail = snapshot || "";
  const isLoggedIn = adminEmail.length > 0;

  const login = (email: string) => {
    sessionStorage.setItem(STORAGE_KEY, email);
    window.dispatchEvent(new Event(AUTH_EVENT));
  };

  const logout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(AUTH_EVENT));
  };

  return (
    <AdminAuthContext.Provider value={{ adminEmail, isLoggedIn, ready, login, logout }}>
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
