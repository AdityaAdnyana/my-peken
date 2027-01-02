"use client";

import { MapPin } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  formatFullAddress,
  type UserAddress,
} from "../../services/address.service";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

interface AddressCardProps {
  address: UserAddress;
  busy?: boolean;
  onEdit: (address: UserAddress) => void;
  onSetPrimary: (address: UserAddress) => void;
  onDelete: (address: UserAddress) => void;
}

export function AddressCard({
  address,
  busy = false,
  onEdit,
  onSetPrimary,
  onDelete,
}: AddressCardProps) {
  const fullLine = formatFullAddress(address);

  return (
    <Card
      className={cn(
        "gap-3 border p-4 shadow-none ring-0 transition-colors sm:p-5",
        address.isPrimary
          ? "border-mypeken-brand bg-emerald-50/40"
          : "border-mypeken-light-gray bg-white",
      )}
    >
      <div className="min-w-0 space-y-1">
        {(address.label || address.isPrimary) && (
          <div className="flex flex-wrap items-center gap-2">
            {address.label && (
              <span className="text-sm font-bold text-mypeken-black">
                {address.label}
              </span>
            )}
            {address.isPrimary && (
              <Badge className="rounded-md bg-mypeken-brand text-[11px] font-semibold text-white">
                Utama
              </Badge>
            )}
          </div>
        )}

        <p className="text-sm font-semibold text-mypeken-black">
          {address.recipientName} &middot; {address.recipientPhone}
        </p>

        <p className="text-xs leading-relaxed text-mypeken-gray sm:text-sm">
          {fullLine}
        </p>

        {address.courierNote && (
          <p className="text-xs text-mypeken-gray">
            Patokan:{" "}
            <span className="text-mypeken-black">{address.courierNote}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-1.5 text-xs font-medium text-mypeken-brand">
          <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
          Sudah Pinpoint &middot; Wilayah Sarbagita
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Button
            type="button"
            variant="link"
            size="xs"
            disabled={busy}
            onClick={() => onEdit(address)}
            className="h-auto p-0 text-xs font-semibold text-mypeken-brand"
          >
            Ubah Alamat
          </Button>

          {!address.isPrimary && (
            <Button
              type="button"
              variant="link"
              size="xs"
              disabled={busy}
              onClick={() => onSetPrimary(address)}
              className="h-auto p-0 text-xs font-semibold text-mypeken-brand"
            >
              Jadikan Alamat Utama
            </Button>
          )}

          <Button
            type="button"
            variant="link"
            size="xs"
            disabled={busy}
            onClick={() => onDelete(address)}
            className="h-auto p-0 text-xs font-semibold text-mypeken-highligh"
          >
            Hapus
          </Button>
        </div>
      </div>
    </Card>
  );
}
