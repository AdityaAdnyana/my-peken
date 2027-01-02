"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import NotifModal from "@/components/admin/common/NotifModal";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { fetchDashboardSummary } from "@/lib/admin-api";
import AdminHeader from "./AdminHeader";
import AdminSidebar from "./AdminSidebar";

interface AdminShellProps {
  judul: string;
  deskripsi?: string;
  breadcrumb?: string;
  badgeKyc?: number;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  children: React.ReactNode;
}

export default function AdminShell({
  judul,
  deskripsi,
  breadcrumb = "Ringkasan",
  badgeKyc,
  searchValue,
  searchPlaceholder,
  onSearchChange,
  children,
}: AdminShellProps) {
  const router = useRouter();
  const { adminEmail, isLoggedIn, ready, logout } = useAdminAuth();
  const [openMobile, setOpenMobile] = useState(false);
  const [notifTerbuka, setNotifTerbuka] = useState(false);
  const [fetchedBadge, setFetchedBadge] = useState(0);

  useEffect(() => {
    if (ready && !isLoggedIn) {
      router.replace("/login");
    }
  }, [ready, isLoggedIn, router]);

  useEffect(() => {
    if (!ready || !isLoggedIn || badgeKyc !== undefined) return;
    let active = true;
    fetchDashboardSummary()
      .then((res) => {
        if (active) setFetchedBadge(res.kyc.pending);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [ready, isLoggedIn, badgeKyc]);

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

  const activeBadge = badgeKyc ?? fetchedBadge;

  return (
    <div className="min-h-screen flex bg-off-white">
      <AdminSidebar
        openMobile={openMobile}
        onCloseMobile={() => setOpenMobile(false)}
        adminEmail={adminEmail}
        badgeKyc={activeBadge}
        onLogout={handleLogout}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminHeader
          breadcrumb={breadcrumb}
          adminEmail={adminEmail}
          totalNotif={activeBadge}
          searchValue={searchValue}
          searchPlaceholder={searchPlaceholder}
          onSearchChange={onSearchChange}
          onOpenMobile={() => setOpenMobile(true)}
          onClickNotif={() => setNotifTerbuka(true)}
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

      <NotifModal
        terbuka={notifTerbuka}
        onTutup={() => setNotifTerbuka(false)}
        jumlahKyc={activeBadge}
      />
    </div>
  );
}
