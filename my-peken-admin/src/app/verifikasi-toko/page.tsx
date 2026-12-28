"use client";

import { useState } from "react";
import AdminShell from "@/components/admin/layout/AdminShell";
import KycDetailModal from "@/components/admin/verifikasi/KycDetailModal";
import TabelKyc from "@/components/admin/verifikasi/TabelKyc";
import TolakKycModal from "@/components/admin/verifikasi/TolakKycModal";
import { dataKycAwal } from "@/data/dataKyc";
import { PengajuanToko, StatusKyc, WilayahSarbagita } from "@/data/types";

const daftarWilayah: Array<"semua" | WilayahSarbagita> = [
  "semua",
  "Denpasar",
  "Badung",
  "Gianyar",
  "Tabanan",
];

export default function VerifikasiTokoPage() {
  const [daftarKyc, setDaftarKyc] = useState<PengajuanToko[]>(dataKycAwal);
  const [filterStatus, setFilterStatus] = useState<"semua" | StatusKyc>("semua");
  const [filterWilayah, setFilterWilayah] = useState<"semua" | WilayahSarbagita>("semua");
  const [kataKunci, setKataKunci] = useState("");
  const [detailToko, setDetailToko] = useState<PengajuanToko | null>(null);
  const [tolakToko, setTolakToko] = useState<PengajuanToko | null>(null);
  const [pesanNotif, setPesanNotif] = useState("");

  const totalAntreanKyc = daftarKyc.filter((item) => item.status === "menunggu").length;
  const teks = kataKunci.toLowerCase();

  const kycTersaring = daftarKyc.filter((item) => {
    const cocokWilayah = filterWilayah === "semua" || item.kabupaten === filterWilayah;
    const cocokCari =
      item.namaToko.toLowerCase().includes(teks) ||
      item.pemilik.toLowerCase().includes(teks);
    return cocokWilayah && cocokCari;
  });

  const jumlahMenunggu = kycTersaring.filter((item) => item.status === "menunggu").length;
  const jumlahDisetujui = kycTersaring.filter((item) => item.status === "disetujui").length;
  const jumlahDitolak = kycTersaring.filter((item) => item.status === "ditolak").length;

  const daftarTab: { value: "semua" | StatusKyc; label: string }[] = [
    { value: "semua", label: `Semua (${kycTersaring.length})` },
    { value: "menunggu", label: `Menunggu (${jumlahMenunggu})` },
    { value: "disetujui", label: `Disetujui (${jumlahDisetujui})` },
    { value: "ditolak", label: `Ditolak (${jumlahDitolak})` },
  ];

  const hasilFilter = kycTersaring.filter(
    (item) => filterStatus === "semua" || item.status === filterStatus
  );

  const handleSetujui = (id: string) => {
    const target = daftarKyc.find((item) => item.id === id);
    setDaftarKyc((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "disetujui", alasanPenolakan: undefined } : item
      )
    );
    setDetailToko(null);
    if (target) {
      setPesanNotif(
        `Toko "${target.namaToko}" disetujui. Notifikasi WhatsApp toko aktif dikirim ke ${target.noWa}.`
      );
    }
  };

  const handleKonfirmasiTolak = (id: string, alasan: string) => {
    const target = daftarKyc.find((item) => item.id === id);
    setDaftarKyc((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "ditolak", alasanPenolakan: alasan } : item
      )
    );
    setTolakToko(null);
    setDetailToko(null);
    if (target) {
      setPesanNotif(
        `Pengajuan "${target.namaToko}" ditolak. Pesan perbaikan dikirim melalui WhatsApp ke ${target.noWa}.`
      );
    }
  };

  return (
    <AdminShell
      judul="Persetujuan Toko Baru (KYC)"
      deskripsi="Tinjau profil toko, dokumen KTP, rekening bank, dan titik koordinat GPS area Sarbagita."
      breadcrumb="Persetujuan Toko"
      badgeKyc={totalAntreanKyc}
      searchValue={kataKunci}
      searchPlaceholder="Cari nama toko atau pemilik..."
      onSearchChange={setKataKunci}
    >
      {pesanNotif && (
        <div className="bg-mypeken-brand/10 border border-mypeken-brand/30 text-mypeken-brand text-xs sm:text-sm px-4 py-3 rounded-xl flex items-center justify-between gap-3">
          <span>{pesanNotif}</span>
          <button
            type="button"
            onClick={() => setPesanNotif("")}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl border border-mypeken-light-gray px-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {daftarTab.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setFilterStatus(tab.value)}
              className={`px-3 py-3 text-xs sm:text-sm border-b-2 transition-colors cursor-pointer ${
                filterStatus === tab.value
                  ? "border-mypeken-brand text-mypeken-brand font-bold"
                  : "border-transparent text-mypeken-gray hover:text-mypeken-black font-medium"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select
          value={filterWilayah}
          onChange={(e) => setFilterWilayah(e.target.value as "semua" | WilayahSarbagita)}
          className="h-9 rounded-lg border border-mypeken-light-gray bg-white px-3 text-xs sm:text-sm text-mypeken-black outline-none focus:border-mypeken-brand my-2"
        >
          {daftarWilayah.map((wil) => (
            <option key={wil} value={wil}>
              {wil === "semua" ? "Semua Wilayah" : wil}
            </option>
          ))}
        </select>
      </div>

      <TabelKyc
        daftar={hasilFilter}
        totalData={daftarKyc.length}
        onSetujui={handleSetujui}
        onDetail={setDetailToko}
        onTolak={setTolakToko}
      />

      <KycDetailModal
        toko={detailToko}
        onTutup={() => setDetailToko(null)}
        onSetujui={handleSetujui}
        onBukaTolak={(toko) => setTolakToko(toko)}
      />

      <TolakKycModal
        toko={tolakToko}
        onTutup={() => setTolakToko(null)}
        onKonfirmasiTolak={handleKonfirmasiTolak}
      />
    </AdminShell>
  );
}
