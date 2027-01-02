"use client";

import Link from "next/link";
import {
  LogOut,
  MapPin,
  ShoppingCart,
  Store,
  User,
  Wallet,
} from "lucide-react";
import { cn, getUserInitials } from "../../lib/utils";
import type { UserProfile } from "../../services/profile.service";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Separator } from "../ui/separator";
import { Skeleton } from "../ui/skeleton";

export type ProfileTabKey = "biodata" | "addresses";

interface ProfileSidebarProps {
  profile: UserProfile | undefined;
  isLoading: boolean;
  activeTab: ProfileTabKey;
  onSelectTab: (tab: ProfileTabKey) => void;
  onLogout: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  BUYER: "Pembeli",
  SELLER: "Penjual & Pembeli",
  ADMIN: "Administrator",
};

export function ProfileSidebar({
  profile,
  isLoading,
  activeTab,
  onSelectTab,
  onLogout,
}: ProfileSidebarProps) {
  const hasStore = Boolean(profile?.store);

  const navButtonCls = (active: boolean) =>
    cn(
      "h-9 w-full justify-start gap-2.5 px-3 text-sm font-normal",
      active
        ? "bg-emerald-50 font-semibold text-mypeken-brand hover:bg-emerald-50 hover:text-mypeken-brand dark:hover:bg-emerald-50"
        : "text-mypeken-black hover:bg-neutral-100 hover:text-mypeken-black dark:hover:bg-neutral-100",
    );

  return (
    <Card className="gap-4 border border-mypeken-light-gray bg-white p-5 shadow-xs ring-0">
      {profile ? (
        <div className="flex items-center gap-3">
          <Avatar size="lg" className="size-12 after:border-transparent">
            <AvatarFallback className="bg-mypeken-brand text-sm font-bold text-white">
              {getUserInitials(profile.fullName)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-mypeken-black">
              {profile.fullName}
            </p>
            <p className="text-xs font-medium text-mypeken-brand">
              {ROLE_LABELS[profile.role] ?? profile.role}
            </p>
          </div>
        </div>
      ) : isLoading ? (
        <div className="flex items-center gap-3">
          <Skeleton className="size-12 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <Avatar size="lg" className="size-12 after:border-transparent">
            <AvatarFallback className="bg-neutral-100 text-mypeken-gray">
              <User className="size-5" aria-hidden="true" />
            </AvatarFallback>
          </Avatar>
          <p className="text-xs text-mypeken-gray">Profil belum dimuat</p>
        </div>
      )}

      {profile && (
        <>
          <Separator className="bg-mypeken-light-gray" />

          <Button
            nativeButton={false}
            render={<Link href={hasStore ? "/Mydashboard" : "/seller/kyc"} />}
            className="w-full gap-2 bg-mypeken-cta text-xs font-semibold text-mypeken-white hover:bg-mypeken-cta/90"
          >
            <Store className="size-4" aria-hidden="true" />
            {hasStore ? "Dashboard Toko" : "Buka Toko Gratis"}
          </Button>
        </>
      )}

      <Separator className="bg-mypeken-light-gray" />

      <div className="space-y-1">
        <p className="px-3 text-xs font-semibold tracking-wide text-mypeken-gray uppercase">
          Profil Saya
        </p>
        <Button
          type="button"
          variant="ghost"
          onClick={() => onSelectTab("biodata")}
          className={navButtonCls(activeTab === "biodata")}
        >
          <User className="size-4 shrink-0" aria-hidden="true" />
          Biodata Diri
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => onSelectTab("addresses")}
          className={navButtonCls(activeTab === "addresses")}
        >
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          Daftar Alamat
          {typeof profile?.addressCount === "number" && (
            <Badge
              variant="secondary"
              className="ml-auto bg-neutral-100 text-[11px] text-mypeken-gray"
            >
              {profile.addressCount}
            </Badge>
          )}
        </Button>
      </div>

      <Separator className="bg-mypeken-light-gray" />

      <div className="space-y-1">
        <p className="px-3 text-xs font-semibold tracking-wide text-mypeken-gray uppercase">
          Aktivitas
        </p>
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link href="/DompetDigitalSaya" />}
          className="h-9 w-full justify-start gap-2.5 px-3 text-sm font-normal text-mypeken-black hover:bg-neutral-100 hover:text-mypeken-black dark:hover:bg-neutral-100"
        >
          <Wallet className="size-4 shrink-0" aria-hidden="true" />
          Saldo Saya
        </Button>
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link href="/cart" />}
          className="h-9 w-full justify-start gap-2.5 px-3 text-sm font-normal text-mypeken-black hover:bg-neutral-100 hover:text-mypeken-black dark:hover:bg-neutral-100"
        >
          <ShoppingCart className="size-4 shrink-0" aria-hidden="true" />
          Keranjang Belanja
        </Button>
      </div>

      <Separator className="bg-mypeken-light-gray" />

      <Button
        type="button"
        variant="ghost"
        onClick={onLogout}
        className="h-9 w-full justify-start gap-2.5 px-3 text-sm font-medium text-mypeken-highligh hover:bg-red-50 hover:text-mypeken-highligh dark:hover:bg-red-50"
      >
        <LogOut className="size-4 shrink-0" aria-hidden="true" />
        Keluar
      </Button>
    </Card>
  );
}
