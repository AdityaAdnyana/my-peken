"use client";

import { useState } from "react";
import AdminShell from "@/components/admin/layout/AdminShell";
import HapusDataModal, { TargetHapus } from "@/components/admin/master-data/HapusDataModal";
import SuspendModal, { TargetSuspend } from "@/components/admin/master-data/SuspendModal";
import TabelPengguna from "@/components/admin/master-data/TabelPengguna";
import TabelToko from "@/components/admin/master-data/TabelToko";
import { dataPenggunaAwal, dataTokoAwal } from "@/data/dataMaster";
import { DataPengguna, DataToko, StatusModerasi, WilayahSarbagita } from "@/data/types";

const daftarWilayah: Array<"semua" | WilayahSarbagita> = ["semua", "Denpasar", "Badung", "Gianyar", "Tabanan"];
const selectClass =
  "h-9 rounded-lg border border-mypeken-light-gray bg-white px-3 text-xs sm:text-sm text-mypeken-black outline-none focus:border-mypeken-brand";

export default function MasterDataPage() {
  const [tabAktif, setTabAktif] = useState<"pengguna" | "toko">("pengguna");
  const [filterStatus, setFilterStatus] = useState<"semua" | "aktif" | "suspended">("semua");
  const [filterWilayah, setFilterWilayah] = useState<"semua" | WilayahSarbagita>("semua");
  const [kataKunci, setKataKunci] = useState("");
  const [daftarPengguna, setDaftarPengguna] = useState<DataPengguna[]>(dataPenggunaAwal);
  const [daftarToko, setDaftarToko] = useState<DataToko[]>(dataTokoAwal);
  const [targetSuspend, setTargetSuspend] = useState<TargetSuspend | null>(null);
  const [targetHapus, setTargetHapus] = useState<TargetHapus | null>(null);
  const [pesanNotif, setPesanNotif] = useState("");

  const teks = kataKunci.toLowerCase();

  const cocokFilter = (status: StatusModerasi, kabupaten: WilayahSarbagita) => {
    const cocokStatus =
      filterStatus === "semua" ||
      (filterStatus === "aktif" ? status === "aktif" : status !== "aktif");
    return cocokStatus && (filterWilayah === "semua" || kabupaten === filterWilayah);
  };

  const penggunaFilter = daftarPengguna.filter(
    (u) =>
      cocokFilter(u.status, u.kabupaten) &&
      (u.nama.toLowerCase().includes(teks) || u.email.toLowerCase().includes(teks))
  );

  const tokoFilter = daftarToko.filter(
    (t) =>
      cocokFilter(t.status, t.kabupaten) &&
      (t.namaToko.toLowerCase().includes(teks) || t.pemilik.toLowerCase().includes(teks))
  );

  const daftarTab: { value: "pengguna" | "toko"; label: string }[] = [
    { value: "pengguna", label: `Pengguna (${penggunaFilter.length})` },
    { value: "toko", label: `Toko (${tokoFilter.length})` },
  ];

  const ubahStatus = (
    jenis: "pengguna" | "toko",
    id: string,
    pembaruan: { status: StatusModerasi; durasiSuspend?: string; alasanSuspend?: string },
    buatPesan: (nama: string) => string
  ) => {
    if (jenis === "pengguna") {
      const target = daftarPengguna.find((u) => u.id === id);
      setDaftarPengguna((prev) => prev.map((u) => (u.id === id ? { ...u, ...pembaruan } : u)));
      if (target) setPesanNotif(buatPesan(target.nama));
    } else {
      const target = daftarToko.find((t) => t.id === id);
      setDaftarToko((prev) => prev.map((t) => (t.id === id ? { ...t, ...pembaruan } : t)));
      if (target) setPesanNotif(buatPesan(target.namaToko));
    }
  };

  const handleKonfirmasiSuspend = (
    jenis: "pengguna" | "toko",
    id: string,
    tipe: "suspended_sementara" | "suspended_permanen",
    durasi: string,
    alasan: string
  ) => {
    const label = jenis === "pengguna" ? "Akun" : "Toko";
    const data = { status: tipe, durasiSuspend: durasi, alasanSuspend: alasan };
    ubahStatus(jenis, id, data, (nama) => `${label} "${nama}" berhasil di-suspend (${durasi}).`);
    setTargetSuspend(null);
  };

  const handleAktifkan = (jenis: "pengguna" | "toko", id: string) => {
    const label = jenis === "pengguna" ? "Akun" : "Toko";
    const data = { status: "aktif" as const, durasiSuspend: undefined, alasanSuspend: undefined };
    ubahStatus(jenis, id, data, (nama) => `${label} "${nama}" diaktifkan kembali.`);
  };

  const handleKonfirmasiHapus = (jenis: "pengguna" | "toko", id: string) => {
    if (jenis === "pengguna") {
      const target = daftarPengguna.find((u) => u.id === id);
      setDaftarPengguna((prev) => prev.filter((u) => u.id !== id));
      if (target) setPesanNotif(`Pengguna "${target.nama}" berhasil dihapus.`);
    } else {
      const target = daftarToko.find((t) => t.id === id);
      setDaftarToko((prev) => prev.filter((t) => t.id !== id));
      if (target) setPesanNotif(`Toko "${target.namaToko}" berhasil dihapus.`);
    }
    setTargetHapus(null);
  };

  return (
    <AdminShell
      judul="Master Data & Moderasi"
      deskripsi="Pantau seluruh data Pengguna dan Toko beserta aksi Suspend dan Hapus."
      breadcrumb="Master Data"
      searchValue={kataKunci}
      searchPlaceholder="Cari nama pengguna, email, atau toko..."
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
              onClick={() => setTabAktif(tab.value)}
              className={`px-3 py-3 text-xs sm:text-sm border-b-2 transition-colors cursor-pointer ${
                tabAktif === tab.value
                  ? "border-mypeken-brand text-mypeken-brand font-bold"
                  : "border-transparent text-mypeken-gray hover:text-mypeken-black font-medium"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 my-2">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as "semua" | "aktif" | "suspended")}
            className={selectClass}
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={filterWilayah}
            onChange={(e) => setFilterWilayah(e.target.value as "semua" | WilayahSarbagita)}
            className={selectClass}
          >
            {daftarWilayah.map((wil) => (
              <option key={wil} value={wil}>
                {wil === "semua" ? "Semua Wilayah" : wil}
              </option>
            ))}
          </select>
        </div>
      </div>

      {tabAktif === "pengguna" ? (
        <TabelPengguna
          daftar={penggunaFilter}
          totalData={daftarPengguna.length}
          onSuspend={(data) => setTargetSuspend({ jenis: "pengguna", data })}
          onAktifkan={(id) => handleAktifkan("pengguna", id)}
          onHapus={(u) => setTargetHapus({ jenis: "pengguna", id: u.id, nama: u.nama })}
        />
      ) : (
        <TabelToko
          daftar={tokoFilter}
          totalData={daftarToko.length}
          onSuspend={(data) => setTargetSuspend({ jenis: "toko", data })}
          onAktifkan={(id) => handleAktifkan("toko", id)}
          onHapus={(t) => setTargetHapus({ jenis: "toko", id: t.id, nama: t.namaToko })}
        />
      )}

      <SuspendModal
        target={targetSuspend}
        onTutup={() => setTargetSuspend(null)}
        onKonfirmasi={handleKonfirmasiSuspend}
      />

      <HapusDataModal
        target={targetHapus}
        onTutup={() => setTargetHapus(null)}
        onKonfirmasi={handleKonfirmasiHapus}
      />
    </AdminShell>
  );
}
