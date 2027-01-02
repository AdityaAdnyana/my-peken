"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import ModalBox from "@/components/admin/common/ModalBox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PengajuanToko } from "@/data/types";
import { ApiError } from "@/lib/api";

interface TolakKycModalProps {
  toko: PengajuanToko | null;
  onTutup: () => void;
  onKonfirmasiTolak: (id: string, alasan: string) => Promise<void>;
}

export default function TolakKycModal({
  toko,
  onTutup,
  onKonfirmasiTolak,
}: TolakKycModalProps) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!toko) return null;

  const handleTutup = () => {
    if (submitting) return;
    setAlasan("");
    setError("");
    onTutup();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = alasan.trim();
    if (clean.length < 10) {
      setError(
        "Alasan penolakan minimal 10 karakter agar penjual tahu bagian yang perlu diperbaiki.",
      );
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onKonfirmasiTolak(toko.id, clean);
      setAlasan("");
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Gagal menyimpan penolakan KYC.",
      );
    } finally {
      setSubmitting(false);
    }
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
          akan disimpan agar penjual dapat memperbaiki datanya ({toko.noWa}).
        </p>

        <div className="space-y-1.5">
          <Label htmlFor="alasan-tolak">Alasan Penolakan</Label>
          <Textarea
            id="alasan-tolak"
            rows={4}
            value={alasan}
            disabled={submitting}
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
            disabled={submitting}
            onClick={handleTutup}
            className="bg-white border-mypeken-light-gray cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className="bg-mypeken-highligh hover:bg-mypeken-highligh/90 text-white cursor-pointer"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting ? "Mengirim..." : "Kirim Penolakan"}
          </Button>
        </div>
      </form>
    </ModalBox>
  );
}
