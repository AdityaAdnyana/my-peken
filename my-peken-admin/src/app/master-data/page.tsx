"use client";

import { useEffect, useState } from "react";
import { ErrorBanner, NotifBanner, PaginationBar, TableSkeleton } from "@/components/admin/common/AsyncFeedback";
import AdminShell from "@/components/admin/layout/AdminShell";
import HapusDataModal, { TargetHapus } from "@/components/admin/master-data/HapusDataModal";
import SuspendModal, { TargetSuspend } from "@/components/admin/master-data/SuspendModal";
import TabelPengguna from "@/components/admin/master-data/TabelPengguna";
import TabelToko from "@/components/admin/master-data/TabelToko";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { DataPengguna, DataToko, WilayahSarbagita } from "@/data/types";
import type { PaginationMeta } from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import { activateMasterEntity, deleteMasterEntity, fetchMasterStores, fetchMasterUsers, suspendMasterEntity } from "@/lib/master-api";

const daftarWilayah: Array<"semua" | WilayahSarbagita> = ["semua", "Denpasar", "Badung", "Gianyar", "Tabanan"];
const selectClass =
  "h-9 rounded-lg border border-mypeken-light-gray bg-white px-3 text-xs sm:text-sm text-mypeken-black outline-none focus:border-mypeken-brand";
const EMPTY_META: PaginationMeta = { total: 0, page: 1, limit: 10, totalPages: 1 };

export default function MasterDataPage() {
  const { ready, isLoggedIn } = useAdminAuth();
  const [tabAktif, setTabAktif] = useState<"pengguna" | "toko">("pengguna");
  const [filterStatus, setFilterStatus] = useState<"semua" | "aktif" | "suspended">("semua");
  const [filterWilayah, setFilterWilayah] = useState<"semua" | WilayahSarbagita>("semua");
  const [kataKunci, setKataKunci] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [daftarPengguna, setDaftarPengguna] = useState<DataPengguna[]>([]);
  const [daftarToko, setDaftarToko] = useState<DataToko[]>([]);
  const [metaPengguna, setMetaPengguna] = useState<PaginationMeta>(EMPTY_META);
  const [metaToko, setMetaToko] = useState<PaginationMeta>(EMPTY_META);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [busyId, setBusyId] = useState("");
  const [targetSuspend, setTargetSuspend] = useState<TargetSuspend | null>(null);
  const [targetHapus, setTargetHapus] = useState<TargetHapus | null>(null);
  const [pesanNotif, setPesanNotif] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => { setSearchQuery(kataKunci.trim()); setPage(1); }, 300);
    return () => window.clearTimeout(timer);
  }, [kataKunci]);

  useEffect(() => {
    if (!ready || !isLoggedIn) return;
    let active = true;

    const loadMaster = async () => {
      try {
        const base = { status: filterStatus, city: filterWilayah, search: searchQuery, limit: 10 };
        const [usersRes, storesRes] = await Promise.all([
          fetchMasterUsers({ ...base, page: tabAktif === "pengguna" ? page : 1 }),
          fetchMasterStores({ ...base, page: tabAktif === "toko" ? page : 1 }),
        ]);
        if (!active) return;
        setDaftarPengguna(usersRes.data);
        setMetaPengguna(usersRes.meta);
        setDaftarToko(storesRes.data);
        setMetaToko(storesRes.meta);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err instanceof ApiError ? err.message : "Gagal memuat data master.");
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadMaster();
    return () => { active = false; };
  }, [ready, isLoggedIn, tabAktif, filterStatus, filterWilayah, searchQuery, page, reloadTick]);

  const refreshData = () => { setLoading(true); setError(""); setReloadTick((n) => n + 1); };
  const findName = (jenis: "pengguna" | "toko", id: string) =>
    jenis === "pengguna"
      ? daftarPengguna.find((u) => u.id === id)?.nama || "Pengguna"
      : daftarToko.find((t) => t.id === id)?.namaToko || "Toko";

  const handleKonfirmasiSuspend = async (
    jenis: "pengguna" | "toko", id: string, tipe: "suspended_sementara" | "suspended_permanen", durasi: string, alasan: string,
  ) => {
    await suspendMasterEntity(jenis, id, tipe, durasi, alasan);
    setTargetSuspend(null);
    setPesanNotif(`${jenis === "pengguna" ? "Akun" : "Toko"} "${findName(jenis, id)}" berhasil di-suspend (${durasi}).`);
    refreshData();
  };

  const handleAktifkan = async (jenis: "pengguna" | "toko", id: string) => {
    setBusyId(id);
    setError("");
    try {
      await activateMasterEntity(jenis, id);
      setPesanNotif(`${jenis === "pengguna" ? "Akun" : "Toko"} "${findName(jenis, id)}" diaktifkan kembali.`);
      refreshData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Gagal mengaktifkan kembali data.");
    } finally {
      setBusyId("");
    }
  };

  const handleKonfirmasiHapus = async (jenis: "pengguna" | "toko", id: string) => {
    const nama = targetHapus?.nama || findName(jenis, id);
    await deleteMasterEntity(jenis, id);
    setTargetHapus(null);
    setPesanNotif(`${jenis === "pengguna" ? "Pengguna" : "Toko"} "${nama}" berhasil dihapus.`);
    refreshData();
  };

  const activeMeta = tabAktif === "pengguna" ? metaPengguna : metaToko;
  const activeCount = tabAktif === "pengguna" ? daftarPengguna.length : daftarToko.length;
  const daftarTab: { value: "pengguna" | "toko"; label: string }[] = [
    { value: "pengguna", label: `Pengguna (${metaPengguna.total})` },
    { value: "toko", label: `Toko (${metaToko.total})` },
  ];

  return (
    <AdminShell
      judul="Master Data & Moderasi"
      deskripsi="Pantau seluruh data Pengguna dan Toko beserta aksi Suspend dan Hapus."
      breadcrumb="Master Data"
      searchValue={kataKunci}
      searchPlaceholder="Cari nama pengguna, email, atau toko..."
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
              onClick={() => { setTabAktif(tab.value); setPage(1); }}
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
            onChange={(e) => { setFilterStatus(e.target.value as "semua" | "aktif" | "suspended"); setPage(1); setLoading(true); }}
            className={selectClass}
          >
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="suspended">Suspended</option>
          </select>

          <select
            value={filterWilayah}
            onChange={(e) => { setFilterWilayah(e.target.value as "semua" | WilayahSarbagita); setPage(1); setLoading(true); }}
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

      {loading ? (
        <TableSkeleton rows={4} />
      ) : tabAktif === "pengguna" ? (
        <TabelPengguna daftar={daftarPengguna} totalData={metaPengguna.total} busyId={busyId} onSuspend={(data) => setTargetSuspend({ jenis: "pengguna", data })} onAktifkan={(id) => handleAktifkan("pengguna", id)} onHapus={(u) => setTargetHapus({ jenis: "pengguna", id: u.id, nama: u.nama })} />
      ) : (
        <TabelToko daftar={daftarToko} totalData={metaToko.total} busyId={busyId} onSuspend={(data) => setTargetSuspend({ jenis: "toko", data })} onAktifkan={(id) => handleAktifkan("toko", id)} onHapus={(t) => setTargetHapus({ jenis: "toko", id: t.id, nama: t.namaToko })} />
      )}

      <PaginationBar page={activeMeta.page} totalPages={activeMeta.totalPages} total={activeMeta.total} shown={activeCount} label={tabAktif} onPageChange={(nextPage) => { setPage(nextPage); setLoading(true); }} />
      <SuspendModal target={targetSuspend} onTutup={() => setTargetSuspend(null)} onKonfirmasi={handleKonfirmasiSuspend} />
      <HapusDataModal target={targetHapus} onTutup={() => setTargetHapus(null)} onKonfirmasi={handleKonfirmasiHapus} />
    </AdminShell>
  );
}
