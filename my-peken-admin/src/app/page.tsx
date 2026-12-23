"use client";

import { MapPin, Package, Scale, Store, Users, Wallet } from "lucide-react";
import AdminShell from "@/components/admin/layout/AdminShell";
import StatCard from "@/components/admin/common/StatCard";
import { formatRupiah } from "@/components/FormatRupiah";

export default function HomePage() {
  return (
    <AdminShell
      judul="Dashboard Admin"
      deskripsi="Ringkasan verifikasi toko baru, resolusi konflik, dan moderasi ekosistem MyPeken."
      breadcrumb="Ringkasan"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          judul="Toko Menunggu Verifikasi"
          nilai={0}
          keterangan="Pengajuan KYC baru belum diproses"
          icon={Store}
          warna="brand"
          href="/verifikasi-toko"
        />
        <StatCard
          judul="Komplain / Konflik Aktif"
          nilai={0}
          keterangan="Dana escrow ditahan dalam sengketa"
          icon={Scale}
          warna="danger"
          href="/resolusi-konflik"
        />
        <StatCard
          judul="Total Pengguna"
          nilai={0}
          keterangan="Akun pembeli dan penjual terdaftar"
          icon={Users}
          warna="netral"
          href="/master-data"
        />
        <StatCard
          judul="Total Toko Terdaftar"
          nilai={0}
          keterangan="Wilayah Sarbagita, Bali"
          icon={MapPin}
          warna="brand"
          href="/master-data"
        />
        <StatCard
          judul="Total Produk UMKM"
          nilai={0}
          keterangan="Katalog produk fisik aktif"
          icon={Package}
          warna="cta"
          href="/master-data"
        />
        <StatCard
          judul="Dana Escrow Ditahan"
          nilai={formatRupiah(0)}
          keterangan="Dalam proses resolusi konflik"
          icon={Wallet}
          warna="brand"
          href="/resolusi-konflik"
        />
      </div>
    </AdminShell>
  );
}
