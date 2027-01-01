"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, Loader2, MapPin, Store, XCircle } from "lucide-react";
import ModalBox from "@/components/admin/common/ModalBox";
import StatusBadge from "@/components/admin/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { PengajuanToko } from "@/data/types";
import FotoPreviewModal, {
  KycDokumenGrid,
  type PreviewFotoTarget,
} from "./FotoPreviewModal";

interface KycDetailModalProps {
  toko: PengajuanToko | null;
  busy?: boolean;
  onTutup: () => void;
  onSetujui: (id: string) => void;
  onBukaTolak: (toko: PengajuanToko) => void;
}

export default function KycDetailModal({
  toko,
  busy = false,
  onTutup,
  onSetujui,
  onBukaTolak,
}: KycDetailModalProps) {
  const [previewFoto, setPreviewFoto] = useState<PreviewFotoTarget | null>(null);

  if (!toko) return null;

  const rekeningSesuai = toko.pemilik.toLowerCase() === toko.namaRekening.toLowerCase();
  const daftarDokumen: PreviewFotoTarget[] = [
    { judul: "Logo Toko", file: toko.logoFile },
    { judul: "Foto KTP Asli", file: toko.fotoKtpFile },
    { judul: "Selfie Memegang KTP", file: toko.selfieKtpFile },
  ];

  const statusLabel =
    toko.status === "disetujui"
      ? "Disetujui"
      : toko.status === "ditolak"
        ? "Ditolak"
        : "Menunggu Verifikasi";
  const statusWarna =
    toko.status === "disetujui" ? "hijau" : toko.status === "ditolak" ? "merah" : "kuning";

  return (
    <>
      <ModalBox
        terbuka={Boolean(toko)}
        judul={`Detail Pengajuan KYC - ${toko.namaToko}`}
        onTutup={onTutup}
        lebar="xl"
      >
        <div className="space-y-5 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-mypeken-light-gray">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-mypeken-brand/10 text-mypeken-brand flex items-center justify-center shrink-0">
                <Store className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-mypeken-black">{toko.namaToko}</h3>
                <p className="text-xs text-mypeken-gray">
                  Pemilik: {toko.pemilik} | WA: {toko.noWa}
                </p>
              </div>
            </div>
            <StatusBadge label={statusLabel} warna={statusWarna} />
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-mypeken-gray">Deskripsi Singkat Toko</p>
            <p className="text-mypeken-black">{toko.deskripsi}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-mypeken-light-gray p-3.5 space-y-1.5">
              <p className="text-xs font-bold text-mypeken-black flex items-center gap-1.5">
                <CreditCard className="h-4 w-4 text-mypeken-brand" /> Identitas & Rekening Bank
              </p>
              <p className="text-xs text-mypeken-gray">
                NIK KTP: <span className="text-mypeken-black font-medium">{toko.nik}</span>
              </p>
              <p className="text-xs text-mypeken-gray">
                Bank: <span className="text-mypeken-black font-medium">{toko.namaBank}</span>
              </p>
              <p className="text-xs text-mypeken-gray">
                No. Rekening: <span className="text-mypeken-black font-medium">{toko.noRekening}</span>
              </p>
              <p className="text-xs text-mypeken-gray">
                Atas Nama: <span className="text-mypeken-black font-medium">{toko.namaRekening}</span>
              </p>
              <p className={`text-xs font-semibold pt-1 ${rekeningSesuai ? "text-mypeken-brand" : "text-mypeken-highligh"}`}>
                {rekeningSesuai
                  ? "Nama rekening sesuai dengan KTP"
                  : "Peringatan: Nama rekening berbeda dengan KTP"}
              </p>
            </div>

            <div className="rounded-xl border border-mypeken-light-gray p-3.5 space-y-1.5">
              <p className="text-xs font-bold text-mypeken-black flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-mypeken-brand" /> Lokasi & GPS Sarbagita
              </p>
              <p className="text-xs text-mypeken-gray">
                Wilayah: <span className="text-mypeken-black font-medium">{toko.kabupaten}, {toko.provinsi}</span>
              </p>
              <p className="text-xs text-mypeken-gray">
                Alamat: <span className="text-mypeken-black">{toko.alamatLengkap}</span>
              </p>
              <p className="text-xs text-mypeken-gray">
                Pin GPS: <span className="font-mono text-mypeken-black">{toko.koordinat}</span>
              </p>
              <p className={`text-xs font-semibold pt-1 ${toko.dalamSarbagita ? "text-mypeken-brand" : "text-mypeken-highligh"}`}>
                {toko.dalamSarbagita
                  ? "Titik koordinat berada dalam area Sarbagita"
                  : "Di luar ketentuan wilayah Sarbagita"}
              </p>
            </div>
          </div>

          <KycDokumenGrid dokumen={daftarDokumen} onPreview={setPreviewFoto} />

          {toko.alasanPenolakan && (
            <div className="rounded-lg bg-mypeken-highligh/10 border border-mypeken-highligh/30 p-3 text-xs text-mypeken-highligh">
              <strong>Alasan Penolakan:</strong> {toko.alasanPenolakan}
            </div>
          )}

          {toko.status === "menunggu" && (
            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-mypeken-light-gray">
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={() => onBukaTolak(toko)}
                className="bg-white border-mypeken-highligh text-mypeken-highligh hover:bg-mypeken-highligh/10 cursor-pointer"
              >
                <XCircle className="h-4 w-4" /> Tolak Pengajuan
              </Button>
              <Button
                type="button"
                disabled={busy}
                onClick={() => onSetujui(toko.id)}
                className="bg-mypeken-brand hover:bg-mypeken-brand/90 text-white cursor-pointer"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                {busy ? "Menyetujui..." : "Setujui Toko"}
              </Button>
            </div>
          )}
        </div>
      </ModalBox>

      <FotoPreviewModal target={previewFoto} onTutup={() => setPreviewFoto(null)} />
    </>
  );
}
