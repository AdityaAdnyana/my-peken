"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import {
  Bell,
  Home,
  LogOut,
  MapPin,
  ShoppingCart,
  Store,
  User,
  Wallet,
} from "lucide-react";
import SearchBar from "./SearchBar";
import LocationPicker from "./LocationPicker";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useAuth } from "../context/auth-context";
import { useCart } from "../context/cart-context";
import { useLogout } from "../hooks/use-logout";
import { getUserInitials } from "../lib/utils";
import {
  PROFILE_SWR_KEY,
  fetchMyProfile,
  type UserProfile,
} from "../services/profile.service";

function getFirstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? "";
}

const Navbar = () => {
  const router = useRouter();
  const { totalQty } = useCart();
  const { isLoggedIn, hydrated } = useAuth();
  const handleLogout = useLogout();
  const { data: profile } = useSWR<UserProfile>(
    hydrated && isLoggedIn ? PROFILE_SWR_KEY : null,
    fetchMyProfile,
  );

  return (
    <header>
      <div className="flex justify-end-safe bg-mypeken-light-gray px-7 py-1 text-sm">
        <Link
          href="/help"
          className="font-medium text-mypeken-brand hover:underline"
        >
          Tanya Mbok Putu
        </Link>
      </div>

      <nav
        aria-label="Navigasi Utama"
        className="flex w-full items-center justify-between border-b border-gray-200 bg-mypeken-white p-3 pb-4"
      >
        <Link href="/" className="flex items-center">
          <p className="hidden text-xl font-bold tracking-wider text-mypeken-brand md:block">
            MyPeken
          </p>
        </Link>

        <div className="flex grow items-center px-7">
          <SearchBar />
        </div>

        <div className="flex items-center gap-4 sm:gap-5">
          <Link href="/" aria-label="Beranda">
            <Home className="h-4 w-4 text-mypeken-gray hover:text-mypeken-brand" />
          </Link>
          <Link href="/" aria-label="Notifikasi">
            <Bell className="h-4 w-4 text-mypeken-gray hover:text-mypeken-brand" />
          </Link>
          <Link
            href="/cart"
            aria-label="Keranjang Belanja"
            className="relative"
          >
            <ShoppingCart className="h-4 w-4 text-mypeken-gray hover:text-mypeken-brand" />
            {totalQty > 0 && (
              <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-mypeken-highligh px-1 text-[10px] font-semibold text-white">
                {totalQty}
              </span>
            )}
          </Link>
          <Link href="/seller/kyc" aria-label="Toko Saya">
            <Store className="h-4 w-4 text-mypeken-gray hover:text-mypeken-brand" />
          </Link>

          {!hydrated || !isLoggedIn ? (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                nativeButton={false}
                render={<Link href="/login" />}
              >
                Masuk
              </Button>
              <Button
                variant="default"
                nativeButton={false}
                render={<Link href="/register" />}
              >
                Daftar
              </Button>
            </div>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Menu akun pengguna"
                    className="flex cursor-pointer items-center gap-2 rounded-full border border-mypeken-light-gray bg-white py-1 pr-3 pl-1 text-sm font-medium text-mypeken-black transition-colors hover:border-mypeken-brand"
                  />
                }
              >
                <Avatar size="default" className="size-7 after:border-transparent">
                  <AvatarFallback className="bg-mypeken-brand text-xs font-semibold text-white">
                    {profile ? (
                      getUserInitials(profile.fullName)
                    ) : (
                      <User className="size-4" aria-hidden="true" />
                    )}
                  </AvatarFallback>
                </Avatar>
                {profile && (
                  <span className="hidden max-w-28 truncate sm:inline">
                    {getFirstName(profile.fullName)}
                  </span>
                )}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={8} className="w-56 bg-white">
                {profile && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel className="px-2.5 py-2">
                        <p className="truncate text-sm font-semibold text-mypeken-black">
                          {profile.fullName}
                        </p>
                        <p className="truncate text-xs font-normal text-mypeken-gray">
                          {profile.email}
                        </p>
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    <DropdownMenuSeparator />
                  </>
                )}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push("/profile")}
                  >
                    <User className="size-4" aria-hidden="true" />
                    Pengaturan Profil
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push("/profile?tab=addresses")}
                  >
                    <MapPin className="size-4" aria-hidden="true" />
                    Daftar Alamat
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push("/DompetDigitalSaya")}
                  >
                    <Wallet className="size-4" aria-hidden="true" />
                    Saldo Saya
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => router.push("/seller/kyc")}
                  >
                    <Store className="size-4" aria-hidden="true" />
                    Toko Saya
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className="cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </nav>

      <div className="text-xs sm:text-sm">
        <div className="flex justify-end-safe border-b border-gray-200 bg-mypeken-white px-7 pb-2">
          <LocationPicker />
        </div>
      </div>
    </header>
  );
};

export default Navbar;
