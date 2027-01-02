"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, BadgeCheck, Clock, Info, RefreshCw, XCircle } from "lucide-react";
import {
  fetchMyKycStatus,
  KycApiError,
  type SellerKycSubmission,
} from "../../lib/kyc-api";
import { Card, CardContent } from "../ui/card";
import { KYC_STEPS, resolveKycStatusCopy } from "./kyc/kyc-form-helpers";

const actionBtnBaseCls =
  "inline-flex h-10 items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-colors max-[479px]:w-full sm:text-sm";

export function KycVerificationStatus() {
  const [submission, setSubmission] = useState<SellerKycSubmission | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;
    const loadStatus = async () => {
      try {
        const res = await fetchMyKycStatus();
        if (!active) return;
        setSubmission(res.submitted ? res.submission : null);
        setError("");
      } catch (err) {
        if (!active) return;
        setError(err instanceof KycApiError ? err.message : "Gagal memuat status verifikasi KYC.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadStatus();
    return () => { active = false; };
  }, [reloadTick]);

  const handleRefresh = () => {
    setLoading(true);
    setError("");
    setReloadTick((n) => n + 1);
  };

  const status = submission?.status ?? null;
  const copy = resolveKycStatusCopy(status, submission?.storeName);

  return (
    <section className="flex flex-col gap-5">
      <style>{`
        [data-slot="sidebar-wrapper"]:has(#kyc-status-heading) > [data-slot="sidebar"] { display: none !important; }
        [data-slot="sidebar-wrapper"]:has(#kyc-status-heading) { min-height: 0 !important; }
      `}</style>

      <h1 id="kyc-status-heading" className="text-xl font-semibold text-neutral-900 sm:text-2xl">
        Status Verifikasi KYC Toko
      </h1>

      <Card className="bg-white ring-mypeken-light-gray">
        <CardContent className="flex flex-col items-center gap-0 px-5 pt-6 pb-6 text-center sm:px-10 sm:pt-8">
          {loading ? (
            <div className="w-full max-w-[440px] space-y-4 py-8 animate-pulse">
              <div className="mx-auto h-16 w-16 rounded-full bg-neutral-200" />
              <div className="mx-auto h-5 w-60 rounded bg-neutral-200" />
              <div className="mx-auto h-4 w-72 rounded bg-neutral-100" />
              <div className="h-24 w-full rounded-xl bg-neutral-100" />
            </div>
          ) : error ? (
            <div className="w-full max-w-[440px] space-y-4 py-6">
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-left text-xs text-red-700 sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
              <button type="button" onClick={handleRefresh} className={`${actionBtnBaseCls} cursor-pointer bg-[#088218] px-5 text-white hover:bg-[#066d14]`}>
                <RefreshCw className="h-4 w-4" /> Coba Lagi
              </button>
            </div>
          ) : (
            <>
              <div className={`flex h-16 w-16 items-center justify-center rounded-full border-2 ${
                status === "APPROVED"
                  ? "border-[#088218] bg-[#E6F4EA] text-[#088218]"
                  : status === "REJECTED"
                    ? "border-red-500 bg-red-50 text-red-600"
                    : "border-[#F2CA74] bg-[#FAF0DC] text-[#9A6700]"
              }`}>
                {status === "APPROVED" ? <BadgeCheck className="h-8 w-8" /> : status === "REJECTED" ? <XCircle className="h-8 w-8" /> : <Clock className="h-8 w-8" />}
              </div>

              <h2 className="mt-5 text-lg font-bold text-neutral-900 sm:text-xl">{copy.title}</h2>
              <p className="mt-3 max-w-[440px] text-xs leading-relaxed text-neutral-700 sm:text-sm">{copy.desc}</p>

              <div className="relative mt-8 w-full max-w-[440px]">
                <div className="absolute top-[18px] right-4 left-4 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-[#ECEAE9]">
                  <div className={`h-full rounded-full transition-all duration-300 ${status === "REJECTED" ? "bg-red-500" : "bg-[#088218]"} ${copy.progress}`} />
                </div>
                <ol className="relative grid grid-cols-3">
                  {KYC_STEPS.map(({ step, label }) => {
                    const done = status === "APPROVED" || (status === "PENDING" && step === 1) || (status === "REJECTED" && step === 1);
                    const active = (status === "PENDING" && step === 2) || (status === "REJECTED" && step === 2);
                    return (
                      <li key={step} className="flex flex-col items-center">
                        <div className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold ${
                          done ? "bg-[#088218] text-white" : active ? (status === "REJECTED" ? "border-2 border-red-500 bg-red-50 text-red-700" : "border-2 border-[#F5BA45] bg-[#FDF0D5] text-[#9A6700]") : "bg-[#E8E6E5] text-neutral-600"
                        }`}>
                          {done ? <BadgeCheck className="h-5 w-5" /> : step}
                        </div>
                        <span className={`mt-2.5 text-xs ${done ? "font-bold text-neutral-900" : active ? "font-bold text-[#9A6700]" : "font-semibold text-neutral-600"}`}>{label}</span>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {status === "REJECTED" && submission?.rejectionReason && (
                <div className="mt-6 w-full max-w-[440px] rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-left text-xs text-red-700">
                  <p className="font-bold">Alasan Penolakan dari Admin:</p>
                  <p className="mt-1 leading-relaxed">{submission.rejectionReason}</p>
                </div>
              )}

              {submission && (
                <div className="mt-6 w-full max-w-[440px] rounded-xl border border-mypeken-light-gray bg-neutral-50/70 px-4 py-3.5 text-left sm:px-5">
                  <h3 className="text-xs font-semibold text-neutral-900">Ringkasan Pengajuan Toko</h3>
                  <dl className="mt-2.5 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                    <div><dt className="text-neutral-500">Nama Toko</dt><dd className="font-medium text-neutral-900">{submission.storeName}</dd></div>
                    <div><dt className="text-neutral-500">Pemilik Rekening</dt><dd className="font-medium text-neutral-900">{submission.bankAccountHolder}</dd></div>
                    <div><dt className="text-neutral-500">Bank Pencairan</dt><dd className="font-medium text-neutral-900">{submission.bankName}</dd></div>
                    <div><dt className="text-neutral-500">Lokasi Toko</dt><dd className="font-medium text-neutral-900">{submission.city}, {submission.province}</dd></div>
                  </dl>
                </div>
              )}

              <aside className="mt-6 flex w-full max-w-[440px] items-start gap-2.5 rounded-xl bg-[#E8F1FD] px-4 py-4 text-left sm:px-5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1E60D5]" />
                <p className="text-xs leading-relaxed text-[#1B4FB0]">{copy.info}</p>
              </aside>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3 max-[479px]:w-full max-[479px]:flex-col">
                {(!submission || status === "REJECTED") && (
                  <Link href="/seller/kyc" className={`${actionBtnBaseCls} bg-[#088218] px-5 text-white hover:bg-[#066d14]`}>
                    {status === "REJECTED" ? "Ajukan Ulang KYC" : "Daftar KYC Sekarang"}
                  </Link>
                )}
                {status === "PENDING" && (
                  <button type="button" onClick={handleRefresh} className={`${actionBtnBaseCls} cursor-pointer border border-neutral-300 px-5 text-neutral-800 hover:bg-neutral-100`}>
                    <RefreshCw className="h-3.5 w-3.5" /> Segarkan Status
                  </button>
                )}
                <Link href="/" className={`${actionBtnBaseCls} border border-neutral-300 px-5 text-neutral-800 hover:bg-neutral-100`}>
                  Lanjut belanja dulu
                </Link>
                {status === "APPROVED" && (
                  <Link href="/Mydashboard" className={`${actionBtnBaseCls} bg-[#f5ba45] px-6 text-[#2a210d] hover:bg-[#eab036]`}>
                    Dashboard Seller
                  </Link>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
