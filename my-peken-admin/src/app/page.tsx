"use client";

import { Ban, MapPin, Store, Users } from "lucide-react";
import AdminShell from "@/components/admin/layout/AdminShell";
import StatCard from "@/components/admin/common/StatCard";
import { dataKycAwal } from "@/data/dataKyc";
import { dataPenggunaAwal, dataTokoAwal } from "@/data/dataMaster";

export default function HomePage() {
  const kycMenunggu = dataKycAwal.filter((item) => item.status === "menunggu").length;
  const penggunaSuspended = dataPenggunaAwal.filter((u) => u.status !== "aktif").length;
  const tokoSuspended = dataTokoAwal.filter((t) => t.status !== "aktif").length;
  const totalSuspended = penggunaSuspended + tokoSuspended;

  return (
    <AdminShell
      judul="Dashboard Admin"
      deskripsi="Ringkasan verifikasi toko baru dan pengelolaan data MyPeken."
      breadcrumb="Ringkasan"
      badgeKyc={kycMenunggu}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          judul="Toko Menunggu Verifikasi"
          nilai={kycMenunggu}
          keterangan="Pengajuan KYC baru belum diproses"
          icon={Store}
          warna="brand"
          href="/verifikasi-toko"
        />
        <StatCard
          judul="Total Pengguna"
          nilai={dataPenggunaAwal.length}
          keterangan="Akun pembeli dan penjual terdaftar"
          icon={Users}
          warna="netral"
          href="/master-data"
        />
        <StatCard
          judul="Total Toko Terdaftar"
          nilai={dataTokoAwal.length}
          keterangan="Wilayah Sarbagita, Bali"
          icon={MapPin}
          warna="brand"
          href="/master-data"
        />
        <StatCard
          judul="Akun & Toko Suspended"
          nilai={totalSuspended}
          keterangan={`${penggunaSuspended} akun pengguna | ${tokoSuspended} toko`}
          icon={Ban}
          warna="danger"
          href="/master-data"
        />
      </div>
    </AdminShell>
  );
}
