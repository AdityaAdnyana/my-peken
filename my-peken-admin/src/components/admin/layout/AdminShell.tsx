"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/context/AdminAuthContext";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

interface AdminShellProps {
  judul: string;
  deskripsi?: string;
  breadcrumb?: string;
  badgeKyc?: number;
  badgeKonflik?: number;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  onClickNotif?: () => void;
  children: React.ReactNode;
}

export default function AdminShell({
  judul,
  deskripsi,
  breadcrumb = "Ringkasan",
  badgeKyc = 0,
  badgeKonflik = 0,
  searchValue,
  searchPlaceholder,
  onSearchChange,
  onClickNotif,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const { adminEmail, isLoggedIn, ready, logout } = useAdminAuth();
  const [openMobile, setOpenMobile] = useState(false);

  useEffect(() => {
    if (ready && !isLoggedIn) {
      router.replace("/login");
    }
  }, [ready, isLoggedIn, router]);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  if (!ready || !isLoggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-off-white text-sm text-mypeken-gray">
        Memuat panel admin...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-off-white">
      <AdminSidebar
        openMobile={openMobile}
        onCloseMobile={() => setOpenMobile(false)}
        adminEmail={adminEmail}
        badgeKyc={badgeKyc}
        badgeKonflik={badgeKonflik}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminHeader
          breadcrumb={breadcrumb}
          adminEmail={adminEmail}
          totalNotif={badgeKyc + badgeKonflik}
          searchValue={searchValue}
          searchPlaceholder={searchPlaceholder}
          onSearchChange={onSearchChange}
          onOpenMobile={() => setOpenMobile(true)}
          onClickNotif={onClickNotif}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-mypeken-black">{judul}</h1>
            {deskripsi && (
              <p className="text-sm text-mypeken-gray mt-1">{deskripsi}</p>
            )}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
