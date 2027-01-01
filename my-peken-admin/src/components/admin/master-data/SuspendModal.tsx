"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import ModalBox from "@/components/admin/common/ModalBox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DataPengguna, DataToko, DurasiSuspend } from "@/data/types";
import { ApiError } from "@/lib/api";

export type TargetSuspend =
  | { jenis: "pengguna"; data: DataPengguna }
  | { jenis: "toko"; data: DataToko };

interface SuspendModalProps {
  target: TargetSuspend | null;
  onTutup: () => void;
  onKonfirmasi: (
    jenis: "pengguna" | "toko",
    id: string,
    tipe: "suspended_sementara" | "suspended_permanen",
    durasi: string,
    alasan: string,
  ) => Promise<void>;
}

const pilihanDurasi: DurasiSuspend[] = ["3 Hari", "7 Hari", "14 Hari", "30 Hari"];

export default function SuspendModal({
  target,
  onTutup,
  onKonfirmasi,
}: SuspendModalProps) {
  const [tipe, setTipe] = useState<"suspended_sementara" | "suspended_permanen">(
    "suspended_sementara",
  );
  const [durasi, setDurasi] = useState<DurasiSuspend>("7 Hari");
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!target) return null;

  const resetForm = () => {
    setTipe("suspended_sementara");
    setDurasi("7 Hari");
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
    const clean = alasan.trim();
    if (clean.length < 5) {
      setError("Alasan suspend wajib diisi minimal 5 karakter.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const labelDurasi = tipe === "suspended_sementara" ? durasi : "Permanen";
      await onKonfirmasi(target.jenis, target.data.id, tipe, labelDurasi, clean);
      resetForm();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal memproses suspend.");
    } finally {
      setSubmitting(false);
    }
  };

  const isToko = target.jenis === "toko";

  return (
    <ModalBox
      terbuka={Boolean(target)}
      judul={isToko ? "Konfirmasi Suspend Toko" : "Konfirmasi Suspend Akun Pengguna"}
      onTutup={handleTutup}
      lebar="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {isToko ? (
          <div className="rounded-lg bg-mypeken-cta/15 border border-mypeken-cta/40 p-3 text-xs text-amber-900">
            Etalase <strong>{target.data.namaToko}</strong> akan disembunyikan dan tidak dapat
            menerima pesanan baru. Pemilik masih dapat login sebagai Pembeli.
          </div>
        ) : (
          <div className="rounded-lg bg-mypeken-highligh/10 border border-mypeken-highligh/30 p-3 text-xs text-mypeken-highligh">
            Akun <strong>{target.data.nama}</strong> ({target.data.email}) akan diblokir dan tidak
            dapat login sebagai Pembeli maupun Penjual selama masa suspend.
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="jenis-suspend">Jenis Suspend</Label>
          <select
            id="jenis-suspend"
            value={tipe}
            disabled={submitting}
            onChange={(e) =>
              setTipe(e.target.value as "suspended_sementara" | "suspended_permanen")
            }
            className="w-full h-9 rounded-lg border border-mypeken-light-gray bg-white px-3 text-sm text-mypeken-black outline-none focus:border-mypeken-brand"
          >
            <option value="suspended_sementara">Suspend Sementara</option>
            <option value="suspended_permanen">Suspend Permanen</option>
          </select>
        </div>

        {tipe === "suspended_sementara" && (
          <div className="space-y-1.5">
            <Label htmlFor="durasi-suspend">Waktu Suspend Sementara</Label>
            <select
              id="durasi-suspend"
              value={durasi}
              disabled={submitting}
              onChange={(e) => setDurasi(e.target.value as DurasiSuspend)}
              className="w-full h-9 rounded-lg border border-mypeken-light-gray bg-white px-3 text-sm text-mypeken-black outline-none focus:border-mypeken-brand"
            >
              {pilihanDurasi.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="alasan-suspend">Alasan Suspend</Label>
          <Textarea
            id="alasan-suspend"
            rows={3}
            value={alasan}
            disabled={submitting}
            onChange={(e) => setAlasan(e.target.value)}
            placeholder="Tulis alasan pelanggaran syarat dan ketentuan..."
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
            {submitting ? "Memproses..." : "Konfirmasi Suspend"}
          </Button>
        </div>
      </form>
    </ModalBox>
  );
}
