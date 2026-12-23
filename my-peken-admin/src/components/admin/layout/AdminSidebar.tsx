"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  LayoutGrid,
  LogOut,
  Scale,
  Store,
  X,
} from "lucide-react";

interface AdminSidebarProps {
  openMobile: boolean;
  onCloseMobile: () => void;
  adminEmail?: string;
  badgeKyc?: number;
  badgeKonflik?: number;
  onLogout?: () => void;
}

export default function AdminSidebar({
  openMobile,
  onCloseMobile,
  adminEmail = "admin@mypeken.id",
  badgeKyc = 0,
  badgeKonflik = 0,
  onLogout,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const menuAdmin = [
    { label: "Dashboard", href: "/", icon: LayoutGrid, badge: 0 },
    { label: "Persetujuan Toko", href: "/verifikasi-toko", icon: Store, badge: badgeKyc },
    { label: "Resolusi Konflik", href: "/resolusi-konflik", icon: Scale, badge: badgeKonflik },
    { label: "Master Data", href: "/master-data", icon: Database, badge: 0 },
  ];

  const isiSidebar = (
    <div className="flex h-full flex-col bg-white border-r border-mypeken-light-gray">
      <div className="flex items-center justify-between px-4 py-5 border-b border-mypeken-light-gray">
        <Link href="/" className="flex items-center gap-3" onClick={onCloseMobile}>
          <div className="h-10 w-10 rounded-xl bg-mypeken-brand text-white flex items-center justify-center font-heading font-bold text-sm">
            MP
          </div>
          <div>
            <p className="font-heading text-base font-bold text-mypeken-black leading-tight">
              MyPeken
            </p>
            <span className="inline-block mt-0.5 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-mypeken-brand/10 text-mypeken-brand">
              Panel Admin
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-mypeken-gray hover:bg-mypeken-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {menuAdmin.map((item) => {
          const Icon = item.icon;
          const aktif = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onCloseMobile}
              className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                aktif
                  ? "bg-mypeken-brand text-white font-semibold shadow-xs"
                  : "text-mypeken-black hover:bg-mypeken-white"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge > 0 && (
                <span className="min-w-5 h-5 px-1.5 rounded-full bg-mypeken-highligh text-white text-[11px] font-bold flex items-center justify-center">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3.5 border-t border-mypeken-light-gray space-y-3">
        <div className="flex items-center gap-2.5 px-1">
          <div className="h-8 w-8 rounded-full bg-mypeken-white border border-mypeken-light-gray text-mypeken-brand text-xs font-bold flex items-center justify-center shrink-0">
            MP
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-mypeken-black truncate">Admin MyPeken</p>
            <p className="text-[11px] text-mypeken-gray truncate">{adminEmail}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-mypeken-highligh border border-mypeken-highligh/40 hover:bg-mypeken-highligh/10 cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        {isiSidebar}
      </aside>

      {openMobile && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full shadow-xl">{isiSidebar}</div>
          <div className="flex-1 bg-black/40" onClick={onCloseMobile} />
        </div>
      )}
    </>
  );
}
