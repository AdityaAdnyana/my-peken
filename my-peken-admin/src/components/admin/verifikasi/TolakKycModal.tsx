"use client";

import { useState } from "react";
import ModalBox from "@/components/admin/common/ModalBox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PengajuanToko } from "@/data/types";

interface TolakKycModalProps {
  toko: PengajuanToko | null;
  onTutup: () => void;
  onKonfirmasiTolak: (id: string, alasan: string) => void;
}

export default function TolakKycModal({
  toko,
  onTutup,
  onKonfirmasiTolak,
}: TolakKycModalProps) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState("");

  if (!toko) return null;

  const handleTutup = () => {
    setAlasan("");
    setError("");
    onTutup();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (alasan.trim().length < 8) {
      setError("Alasan penolakan minimal 8 karakter agar penjual tahu bagian yang perlu diperbaiki.");
      return;
    }
    onKonfirmasiTolak(toko.id, alasan.trim());
    setAlasan("");
    setError("");
  };

  return (
    <ModalBox
      terbuka={Boolean(toko)}
      judul="Tolak Pengajuan Toko"
      onTutup={handleTutup}
      lebar="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-mypeken-gray">
          Alasan penolakan untuk <strong className="text-mypeken-black">{toko.namaToko}</strong>{" "}
          akan dikirim melalui WhatsApp ({toko.noWa}) agar penjual dapat memperbaiki datanya.
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="alasan-tolak">Alasan Penolakan</Label>
          <Textarea
            id="alasan-tolak"
            rows={4}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            placeholder="Contoh: Foto KTP kurang jelas atau nama rekening bank tidak sesuai dengan KTP."
            className="border-mypeken-light-gray bg-white dark:bg-white"
          />
          {error && <p className="text-xs text-mypeken-highligh">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleTutup}
            className="bg-white border-mypeken-light-gray cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="submit"
            className="bg-mypeken-highligh hover:bg-mypeken-highligh/90 text-white cursor-pointer"
          >
            Kirim Penolakan
          </Button>
        </div>
      </form>
    </ModalBox>
  );
}
