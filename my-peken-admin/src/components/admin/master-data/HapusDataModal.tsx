"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import ModalBox from "@/components/admin/common/ModalBox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";

export interface TargetHapus {
  jenis: "pengguna" | "toko";
  id: string;
  nama: string;
}

interface HapusDataModalProps {
  target: TargetHapus | null;
  onTutup: () => void;
  onKonfirmasi: (jenis: "pengguna" | "toko", id: string) => Promise<void>;
}

export default function HapusDataModal({
  target,
  onTutup,
  onKonfirmasi,
}: HapusDataModalProps) {
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!target) return null;

  const label = target.jenis === "toko" ? "Toko" : "Pengguna";

  const resetForm = () => {
    setAlasan("");
    setError("");
  };

  const handleTutup = () => {
    if (submitting) return;
    resetForm();
    onTutup();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (alasan.trim().length < 5) {
      setError("Alasan penghapusan wajib diisi minimal 5 karakter.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await onKonfirmasi(target.jenis, target.id);
      resetForm();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menghapus data.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalBox
      terbuka={Boolean(target)}
      judul={`Konfirmasi Hapus ${label}`}
      onTutup={handleTutup}
      lebar="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="rounded-lg bg-mypeken-highligh/10 border border-mypeken-highligh/30 p-3 text-xs text-mypeken-highligh">
          Data {label.toLowerCase()} <strong>{target.nama}</strong> akan dihapus permanen dari
          daftar master data.
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="alasan-hapus">Alasan Penghapusan</Label>
          <Textarea
            id="alasan-hapus"
            rows={3}
            value={alasan}
            disabled={submitting}
            onChange={(e) => setAlasan(e.target.value)}
            placeholder="Tulis alasan penghapusan data..."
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
            {submitting ? "Menghapus..." : `Hapus ${label}`}
          </Button>
        </div>
      </form>
    </ModalBox>
  );
}
