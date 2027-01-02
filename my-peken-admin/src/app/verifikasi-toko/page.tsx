"use client";

import { useEffect, useState } from "react";
import {
  ErrorBanner,
  NotifBanner,
  PaginationBar,
  TableSkeleton,
} from "@/components/admin/common/AsyncFeedback";
import AdminShell from "@/components/admin/layout/AdminShell";
import KycDetailModal from "@/components/admin/verifikasi/KycDetailModal";
import TabelKyc from "@/components/admin/verifikasi/TabelKyc";
import TolakKycModal from "@/components/admin/verifikasi/TolakKycModal";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { PengajuanToko, StatusKyc, WilayahSarbagita } from "@/data/types";
import { approveKyc, fetchKycList, rejectKyc, type KycCounts, type PaginationMeta } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";

const daftarWilayah: Array<"semua" | WilayahSarbagita> = ["semua", "Denpasar", "Badung", "Gianyar", "Tabanan"];
const EMPTY_COUNTS: KycCounts = { pending: 0, approved: 0, rejected: 0, total: 0 };
const EMPTY_META: PaginationMeta = { total: 0, page: 1, limit: 10, totalPages: 1 };

export default function VerifikasiTokoPage() {
  const { ready, isLoggedIn } = useAdminAuth();
  const [daftarKyc, setDaftarKyc] = useState<PengajuanToko[]>([]);
  const [counts, setCounts] = useState<KycCounts>(EMPTY_COUNTS);
  const [meta, setMeta] = useState<PaginationMeta>(EMPTY_META);
  const [filterStatus, setFilterStatus] = useState<"semua" | StatusKyc>("semua");
  const [filterWilayah, setFilterWilayah] = useState<"semua" | WilayahSarbagita>("semua");
  const [kataKunci, setKataKunci] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [busyId, setBusyId] = useState("");
  const [detailToko, setDetailToko] = useState<PengajuanToko | null>(null);
  const [tolakToko, setTolakToko] = useState<PengajuanToko | null>(null);
  const [pesanNotif, setPesanNotif] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => { setSearchQuery(kataKunci.trim()); setPage(1); }, 300);
    return () => window.clearTimeout(timer);
  }, [kataKunci]);

  useEffect(() => {
    if (!ready || !isLoggedIn) return;
    let active = true;

    const loadKyc = async () => {
      try {
        const res = await fetchKycList({
          status: filterStatus,
          city: filterWilayah,
          search: searchQuery,
          page,
          limit: 10,
        });
        if (!active) return;
        setDaftarKyc(res.data);
        setCounts(res.counts);
        setMeta(res.meta);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : "Gagal memuat data pengajuan KYC.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadKyc();
    return () => { active = false; };
  }, [ready, isLoggedIn, filterStatus, filterWilayah, searchQuery, page, reloadTick]);

  const refreshData = () => { setLoading(true); setError(""); setReloadTick((n) => n + 1); };

  const handleSetujui = async (id: string) => {
    setBusyId(id);
    setError("");
    try {
      const updated = await approveKyc(id);
      setDetailToko(null);
      setPesanNotif(`Toko "${updated.namaToko}" disetujui dan otomatis aktif pada daftar toko.`);
      refreshData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal menyetujui pengajuan toko.");
    } finally {
      setBusyId("");
    }
  };

  const handleKonfirmasiTolak = async (id: string, alasan: string) => {
    setBusyId(id);
    try {
      const updated = await rejectKyc(id, alasan);
      setTolakToko(null);
      setDetailToko(null);
      setPesanNotif(`Pengajuan "${updated.namaToko}" ditolak beserta alasan perbaikan untuk penjual.`);
      refreshData();
    } finally {
      setBusyId("");
    }
  };

  const daftarTab: { value: "semua" | StatusKyc; label: string }[] = [
    { value: "semua", label: `Semua (${counts.total})` },
    { value: "menunggu", label: `Menunggu (${counts.pending})` },
    { value: "disetujui", label: `Disetujui (${counts.approved})` },
    { value: "ditolak", label: `Ditolak (${counts.rejected})` },
  ];

  return (
    <AdminShell
      judul="Persetujuan Toko Baru (KYC)"
      deskripsi="Tinjau profil toko, dokumen KTP, rekening bank, dan titik koordinat GPS area Sarbagita."
      breadcrumb="Persetujuan Toko"
      badgeKyc={counts.pending}
      searchValue={kataKunci}
      searchPlaceholder="Cari nama toko, pemilik, atau NIK..."
      onSearchChange={setKataKunci}
    >
      <NotifBanner message={pesanNotif} onClose={() => setPesanNotif("")} />
      {error && <ErrorBanner message={error} onRetry={refreshData} />}

      <div className="bg-white rounded-xl border border-mypeken-light-gray px-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1">
          {daftarTab.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => { setFilterStatus(tab.value); setPage(1); setLoading(true); }}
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
          onChange={(e) => { setFilterWilayah(e.target.value as "semua" | WilayahSarbagita); setPage(1); setLoading(true); }}
          className="h-9 rounded-lg border border-mypeken-light-gray bg-white px-3 text-xs sm:text-sm text-mypeken-black outline-none focus:border-mypeken-brand my-2"
        >
          {daftarWilayah.map((wil) => (
            <option key={wil} value={wil}>
              {wil === "semua" ? "Semua Wilayah" : wil}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : (
        <TabelKyc
          daftar={daftarKyc}
          totalData={meta.total}
          busyId={busyId}
          onSetujui={handleSetujui}
          onDetail={setDetailToko}
          onTolak={setTolakToko}
        />
      )}

      <PaginationBar
        page={meta.page}
        totalPages={meta.totalPages}
        total={meta.total}
        shown={daftarKyc.length}
        label="pengajuan toko"
        onPageChange={(nextPage) => { setPage(nextPage); setLoading(true); }}
      />

      <KycDetailModal
        toko={detailToko}
        busy={Boolean(detailToko && busyId === detailToko.id)}
        onTutup={() => setDetailToko(null)}
        onSetujui={handleSetujui}
        onBukaTolak={setTolakToko}
      />

      <TolakKycModal toko={tolakToko} onTutup={() => setTolakToko(null)} onKonfirmasiTolak={handleKonfirmasiTolak} />
    </AdminShell>
  );
}
