"use client";

import { Bell, Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface AdminHeaderProps {
  breadcrumb: string;
  adminEmail?: string;
  totalNotif?: number;
  searchValue?: string;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  onOpenMobile: () => void;
  onClickNotif?: () => void;
}

export default function AdminHeader({
  breadcrumb,
  adminEmail = "admin@mypeken.id",
  totalNotif = 0,
  searchValue = "",
  searchPlaceholder = "Cari toko, pengguna, atau ID pesanan...",
  onSearchChange,
  onOpenMobile,
  onClickNotif,
}: AdminHeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-mypeken-light-gray px-4 sm:px-6 lg:px-8 py-3">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-2 rounded-lg border border-mypeken-light-gray text-mypeken-black hover:bg-mypeken-white cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 max-w-sm space-y-1.5 min-w-0">
            <p className="text-xs text-mypeken-gray truncate">
              Dashboard / <strong className="text-mypeken-black font-semibold">{breadcrumb}</strong>
            </p>
            {onSearchChange && (
              <div className="relative">
                <Search className="h-4 w-4 text-mypeken-gray absolute left-3 top-2.5" />
                <Input
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="pl-9 h-9 border-mypeken-light-gray bg-white dark:bg-white text-sm"
                />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClickNotif}
            className="relative h-9 w-9 rounded-lg border border-mypeken-light-gray bg-white text-mypeken-black hover:bg-mypeken-white flex items-center justify-center cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {totalNotif > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-4.5 h-4.5 px-1 rounded-full bg-mypeken-highligh text-white text-[10px] font-bold flex items-center justify-center">
                {totalNotif}
              </span>
            )}
          </button>

          <div className="flex items-center gap-2.5 rounded-full border border-mypeken-light-gray bg-off-white py-1 px-1 sm:pr-3">
            <div className="relative h-8 w-8 rounded-full bg-mypeken-brand text-white text-xs font-bold flex items-center justify-center">
              MP
              <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full bg-mypeken-brand border-2 border-white" />
            </div>
            <div className="hidden sm:block leading-tight">
              <p className="text-xs font-semibold text-mypeken-black">Admin MyPeken</p>
              <p className="text-[11px] text-mypeken-gray">{adminEmail}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
