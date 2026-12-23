"use client";

import { useState } from "react";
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
  const [openMobile, setOpenMobile] = useState(false);

  return (
    <div className="min-h-screen flex bg-off-white">
      <AdminSidebar
        openMobile={openMobile}
        onCloseMobile={() => setOpenMobile(false)}
        badgeKyc={badgeKyc}
        badgeKonflik={badgeKonflik}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <AdminHeader
          breadcrumb={breadcrumb}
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
