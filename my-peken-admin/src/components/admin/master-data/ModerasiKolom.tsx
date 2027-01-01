"use client";

import StatusBadge from "@/components/admin/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { StatusModerasi } from "@/data/types";

interface StatusModerasiBadgeProps {
  status: StatusModerasi;
  durasi?: string;
}

export function StatusModerasiBadge({ status, durasi }: StatusModerasiBadgeProps) {
  const label =
    status === "aktif"
      ? "Aktif"
      : status === "suspended_permanen"
        ? "Suspend Permanen"
        : `Suspend ${durasi || "Sementara"}`;

  const warna =
    status === "aktif"
      ? "hijau"
      : status === "suspended_permanen"
        ? "merah"
        : "kuning";

  return <StatusBadge label={label} warna={warna} />;
}

interface TombolModerasiProps {
  status: StatusModerasi;
  onSuspend: () => void;
  onAktifkan: () => void;
  onHapus: () => void;
}

export function TombolModerasi({
  status,
  onSuspend,
  onAktifkan,
  onHapus,
}: TombolModerasiProps) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      {status === "aktif" ? (
        <Button
          size="sm"
          variant="outline"
          onClick={onSuspend}
          className="bg-white border-mypeken-cta text-amber-800 hover:bg-mypeken-cta/15 cursor-pointer"
        >
          Suspend
        </Button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          onClick={onAktifkan}
          className="bg-white border-mypeken-brand text-mypeken-brand hover:bg-mypeken-brand/10 cursor-pointer"
        >
          Aktifkan
        </Button>
      )}
      <Button
        size="sm"
        variant="outline"
        onClick={onHapus}
        className="bg-white border-mypeken-highligh text-mypeken-highligh hover:bg-mypeken-highligh/10 cursor-pointer"
      >
        Hapus
      </Button>
    </div>
  );
}
