"use client";

import { useEffect, useState } from "react";
import { Ban, MapPin, Store, Users } from "lucide-react";
import { ErrorBanner, StatCardsSkeleton } from "@/components/admin/common/AsyncFeedback";
import StatCard from "@/components/admin/common/StatCard";
import AdminShell from "@/components/admin/layout/AdminShell";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { fetchDashboardSummary, type DashboardSummary } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";

export default function HomePage() {
  const { ready, isLoggedIn } = useAdminAuth();
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!ready || !isLoggedIn) return;
    let active = true;

    const loadSummary = async () => {
      try {
        const res = await fetchDashboardSummary();
        if (!active) return;
        setSummary(res);
        setError("");
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof ApiError
            ? err.message
            : "Gagal memuat ringkasan dashboard.";
        setError(msg);
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadSummary();
    return () => {
      active = false;
    };
  }, [ready, isLoggedIn, reloadTick]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadTick((n) => n + 1);
  };

  return (
    <AdminShell
      judul="Dashboard Admin"
      deskripsi="Ringkasan verifikasi toko baru dan pengelolaan data MyPeken."
      breadcrumb="Ringkasan"
      badgeKyc={summary?.kyc.pending ?? 0}
    >
      {error && <ErrorBanner message={error} onRetry={handleRetry} />}

      {loading && !summary ? (
        <StatCardsSkeleton />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            judul="Toko Menunggu Verifikasi"
            nilai={summary?.kyc.pending ?? 0}
            keterangan="Pengajuan KYC baru belum diproses"
            icon={Store}
            warna="brand"
            href="/verifikasi-toko"
          />
          <StatCard
            judul="Total Pengguna"
            nilai={summary?.users.total ?? 0}
            keterangan="Akun pembeli dan penjual terdaftar"
            icon={Users}
            warna="netral"
            href="/master-data"
          />
          <StatCard
            judul="Total Toko Terdaftar"
            nilai={summary?.stores.total ?? 0}
            keterangan="Wilayah Sarbagita, Bali"
            icon={MapPin}
            warna="brand"
            href="/master-data"
          />
          <StatCard
            judul="Akun & Toko Suspended"
            nilai={summary?.totalSuspended ?? 0}
            keterangan={`${summary?.users.suspended ?? 0} akun pengguna | ${summary?.stores.suspended ?? 0} toko`}
            icon={Ban}
            warna="danger"
            href="/master-data"
          />
        </div>
      )}
    </AdminShell>
  );
}
