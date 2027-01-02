"use client";

import Link from "next/link";
import { Check, MapPin, Plus } from "lucide-react";
import {
  formatFullAddress,
  type UserAddress,
} from "../../services/address.service";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface CheckoutAddressPickerModalProps {
  addresses: UserAddress[];
  selectedId: string | null;
  onSelect: (address: UserAddress) => void;
  onAddNew: () => void;
  onClose: () => void;
}

export function CheckoutAddressPickerModal({
  addresses,
  selectedId,
  onSelect,
  onAddNew,
  onClose,
}: CheckoutAddressPickerModalProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="flex max-h-[85vh] max-w-xl flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-mypeken-light-gray px-5 py-4 pr-12">
          <DialogTitle className="text-base font-bold text-mypeken-black">
            Pilih Alamat Pengiriman
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {addresses.map((address) => {
            const isSelected = address.id === selectedId;
            return (
              <button
                key={address.id}
                type="button"
                onClick={() => onSelect(address)}
                className={`w-full cursor-pointer rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? "border-mypeken-brand bg-emerald-50/50"
                    : "border-mypeken-light-gray bg-white hover:border-mypeken-brand/60"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    {(address.label || address.isPrimary) && (
                      <div className="flex flex-wrap items-center gap-2">
                        {address.label && (
                          <span className="text-sm font-bold text-mypeken-black">
                            {address.label}
                          </span>
                        )}
                        {address.isPrimary && (
                          <Badge className="rounded-md bg-mypeken-brand text-[10px] font-semibold text-white">
                            Utama
                          </Badge>
                        )}
                      </div>
                    )}
                    <p className="text-xs font-semibold text-mypeken-black">
                      {address.recipientName} &middot; {address.recipientPhone}
                    </p>
                    <p className="text-xs leading-relaxed text-mypeken-gray">
                      {formatFullAddress(address)}
                    </p>
                    {address.courierNote && (
                      <p className="text-[11px] text-mypeken-gray">
                        Patokan: {address.courierNote}
                      </p>
                    )}
                    <p className="flex items-center gap-1 pt-0.5 text-[11px] font-medium text-mypeken-brand">
                      <MapPin className="size-3 shrink-0" aria-hidden="true" />
                      Wilayah Sarbagita
                    </p>
                  </div>

                  {isSelected && (
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-mypeken-brand text-white">
                      <Check className="size-3.5" aria-hidden="true" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <DialogFooter className="flex-row flex-wrap items-center justify-between border-t border-mypeken-light-gray bg-white px-5 py-3.5 sm:justify-between">
          <Button
            variant="link"
            size="sm"
            nativeButton={false}
            render={<Link href="/profile?tab=addresses" />}
            className="h-auto p-0 text-xs font-semibold text-mypeken-brand"
          >
            Kelola Buku Alamat
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onAddNew}
            className="gap-1.5 bg-mypeken-cta px-4 text-xs font-semibold text-mypeken-white hover:bg-mypeken-cta/90"
          >
            <Plus className="size-3.5" aria-hidden="true" />
            Tambah Alamat Baru
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
