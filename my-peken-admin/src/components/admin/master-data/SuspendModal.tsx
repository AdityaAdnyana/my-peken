"use client";

import { useState } from "react";
import ModalBox from "@/components/admin/common/ModalBox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { DataPengguna, DataToko, DurasiSuspend } from "@/data/types";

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
    alasan: string
  ) => void;
}

const pilihanDurasi: DurasiSuspend[] = ["3 Hari", "7 Hari", "14 Hari", "30 Hari"];

export default function SuspendModal({
  target,
  onTutup,
  onKonfirmasi,
}: SuspendModalProps) {
  const [tipe, setTipe] = useState<"suspended_sementara" | "suspended_permanen">(
    "suspended_sementara"
  );
  const [durasi, setDurasi] = useState<DurasiSuspend>("7 Hari");
  const [alasan, setAlasan] = useState("");
  const [error, setError] = useState("");

  if (!target) return null;

  const resetForm = () => {
    setTipe("suspended_sementara");
    setDurasi("7 Hari");
    setAlasan("");
    setError("");
  };

  const handleTutup = () => {
    resetForm();
    onTutup();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (alasan.trim().length < 5) {
      setError("Alasan suspend wajib diisi minimal 5 karakter.");
      return;
    }
    const labelDurasi = tipe === "suspended_sementara" ? durasi : "Permanen";
    onKonfirmasi(target.jenis, target.data.id, tipe, labelDurasi, alasan.trim());
    resetForm();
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
            menerima pesanan baru. Pesanan berjalan ({target.data.pesananBerjalan} pesanan) tetap
            wajib diselesaikan atau dibatalkan, namun pemilik masih dapat login sebagai Pembeli.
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
            onClick={handleTutup}
            className="bg-white border-mypeken-light-gray cursor-pointer"
          >
            Batal
          </Button>
          <Button
            type="submit"
            className="bg-mypeken-highligh hover:bg-mypeken-highligh/90 text-white cursor-pointer"
          >
            Konfirmasi Suspend
          </Button>
        </div>
      </form>
    </ModalBox>
  );
}
