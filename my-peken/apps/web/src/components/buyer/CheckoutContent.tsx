"use client";

import { useState } from "react";
import Link from "next/link";
import useSWR from "swr";
import { MapPin, Plus } from "lucide-react";
import { CartItemCard } from "./CartItemCard";
import { CheckoutAddressPickerModal } from "./CheckoutAddressPickerModal";
import { AddressFormModal } from "../profile/AddressFormModal";
import { ErrorRetryState } from "../profile/ErrorRetryState";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { useCart } from "../../context/cart-context";
import { useRequireAuth } from "../../hooks/use-require-auth";
import {
  addressesSwrKey,
  fetchMyAddresses,
  formatFullAddress,
  type UserAddress,
} from "../../services/address.service";
import { formatRupiah } from "../utils/priceUtils";

const COURIERS = [
  { id: "jne", label: "JNE" },
  { id: "gojek", label: "GO-JEK" },
  { id: "shopee", label: "Shopee Express" },
];

const PAYMENTS = [
  { id: "bca", label: "BCA Virtual Account" },
  { id: "bri", label: "BRI Virtual Account" },
  { id: "alfamart", label: "Alfamart" },
];

export function CheckoutContent() {
  const { ready } = useRequireAuth();
  const { items, hydrated, totalPrice } = useCart();
  const [courier, setCourier] = useState("jne");
  const [payment, setPayment] = useState("bca");
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);

  const {
    data: addresses = [],
    error: addressError,
    isLoading: addressesLoading,
    mutate: mutateAddresses,
  } = useSWR<UserAddress[]>(
    ready ? addressesSwrKey("") : null,
    () => fetchMyAddresses(),
  );

  const activeAddress =
    addresses.find((item) => item.id === selectedAddressId) ??
    addresses.find((item) => item.isPrimary) ??
    null;

  if (!ready || !hydrated) {
    return <p className="p-3 text-sm text-mypeken-gray">Memuat checkout...</p>;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
        <p className="text-sm text-mypeken-gray">Belum ada produk untuk di-checkout.</p>
        <Link href="/cart" className="text-sm font-medium text-mypeken-brand underline">
          Kembali ke keranjang
        </Link>
      </div>
    );
  }

  async function handleAddressCreated(saved: UserAddress) {
    setFormOpen(false);
    setSelectedAddressId(saved.id);
    await mutateAddresses();
  }

  return (
    <div>
      <h1 className="p-3 text-2xl font-bold text-mypeken-black">Checkout</h1>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="rounded-xl border border-mypeken-light-gray bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <p className="mb-2 flex items-center gap-1 text-xs font-bold tracking-wide text-mypeken-gray uppercase">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  Alamat Pengiriman
                </p>

                {addressesLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-full max-w-md" />
                  </div>
                ) : addressError ? (
                  <ErrorRetryState
                    compact
                    message="Gagal memuat alamat pengiriman."
                    onRetry={() => void mutateAddresses()}
                  />
                ) : !activeAddress ? (
                  <div className="space-y-2.5">
                    <p className="text-xs text-mypeken-gray">
                      Anda belum memiliki alamat pengiriman tersimpan.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => setFormOpen(true)}
                        className="gap-1.5 bg-mypeken-cta px-3.5 text-xs font-semibold text-mypeken-white hover:bg-mypeken-cta/90"
                      >
                        <Plus className="size-3.5" aria-hidden="true" />
                        Tambah Alamat Pengiriman
                      </Button>
                      <Button
                        variant="link"
                        size="sm"
                        nativeButton={false}
                        render={<Link href="/profile?tab=addresses" />}
                        className="h-auto p-0 text-xs font-semibold text-mypeken-brand"
                      >
                        Buka Buku Alamat
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-mypeken-black">
                        {activeAddress.label ? (
                          <>
                            {activeAddress.label} &middot; {activeAddress.recipientName}
                          </>
                        ) : (
                          activeAddress.recipientName
                        )}
                      </p>
                      {activeAddress.isPrimary && (
                        <Badge className="rounded-md bg-mypeken-brand text-[10px] font-semibold text-white">
                          Utama
                        </Badge>
                      )}
                      <span className="text-xs text-mypeken-gray">
                        {activeAddress.recipientPhone}
                      </span>
                    </div>
                    <p className="max-w-xl text-xs leading-relaxed text-mypeken-gray">
                      {formatFullAddress(activeAddress)}
                    </p>
                    {activeAddress.courierNote && (
                      <p className="text-[11px] text-mypeken-gray">
                        Patokan: {activeAddress.courierNote}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {activeAddress && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setPickerOpen(true)}
                  className="shrink-0 border-mypeken-brand bg-white px-3 text-xs font-bold text-mypeken-brand hover:bg-emerald-50 hover:text-mypeken-brand dark:border-mypeken-brand dark:bg-white dark:hover:bg-emerald-50"
                >
                  Pilih Alamat Lain
                </Button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <CartItemCard key={item.key} item={item} />
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-mypeken-light-gray bg-white p-4 shadow-sm">
            <label htmlFor="kurir" className="shrink-0 text-sm font-bold text-mypeken-black">
              Pilih Kurir Pengiriman:
            </label>
            <select
              id="kurir"
              name="kurir"
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              className="w-full max-w-xs cursor-pointer rounded-lg border border-mypeken-light-gray bg-white p-2.5 text-sm text-mypeken-black outline-none focus:border-mypeken-brand focus:ring-1 focus:ring-mypeken-brand"
            >
              {COURIERS.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <aside className="sticky top-6 flex flex-col gap-4 rounded-xl border border-mypeken-light-gray bg-white p-5 shadow-sm">
          <h2 className="border-b border-mypeken-light-gray pb-2 text-sm font-bold text-mypeken-black">
            Metode Pembayaran
          </h2>

          <div className="flex flex-col gap-3 text-xs">
            {PAYMENTS.map((option) => (
              <label key={option.id} className="flex cursor-pointer items-center justify-between">
                <span className="font-bold text-mypeken-black">{option.label}</span>
                <input
                  type="radio"
                  name="payment"
                  value={option.id}
                  checked={payment === option.id}
                  onChange={(e) => setPayment(e.target.value)}
                  className="h-4 w-4 cursor-pointer accent-mypeken-brand"
                />
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-3 border-t border-mypeken-light-gray pt-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-mypeken-black">Total Tagihan</span>
              <span className="text-base font-bold text-mypeken-black">
                {formatRupiah(totalPrice)}
              </span>
            </div>

            <button
              type="button"
              className="w-full cursor-pointer rounded-xl bg-mypeken-brand py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-mypeken-brand/90"
            >
              Bayar Sekarang
            </button>
          </div>

          <Link
            href="/cart"
            className="text-center text-xs font-medium text-mypeken-gray underline hover:text-mypeken-brand"
          >
            Kembali ke keranjang
          </Link>
        </aside>
      </div>

      {pickerOpen && (
        <CheckoutAddressPickerModal
          addresses={addresses}
          selectedId={activeAddress?.id ?? null}
          onSelect={(address) => {
            setSelectedAddressId(address.id);
            setPickerOpen(false);
          }}
          onAddNew={() => {
            setPickerOpen(false);
            setFormOpen(true);
          }}
          onClose={() => setPickerOpen(false)}
        />
      )}

      {formOpen && (
        <AddressFormModal
          key="checkout-new-address"
          hasAnyAddress={addresses.length > 0}
          onClose={() => setFormOpen(false)}
          onSaved={(saved) => {
            void handleAddressCreated(saved);
          }}
        />
      )}
    </div>
  );
}
