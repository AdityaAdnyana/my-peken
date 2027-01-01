"use client";

import { AlertCircle, ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function NotifBanner({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) {
  if (!message) return null;
  return (
    <div className="bg-mypeken-brand/10 border border-mypeken-brand/30 text-mypeken-brand text-xs sm:text-sm px-4 py-3 rounded-xl flex items-center justify-between gap-3">
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        className="text-xs font-semibold underline cursor-pointer shrink-0"
      >
        Tutup
      </button>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-xl border border-mypeken-highligh/30 bg-mypeken-highligh/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-xs sm:text-sm text-mypeken-highligh">
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={onRetry}
          className="bg-white border-mypeken-highligh/40 text-mypeken-highligh hover:bg-mypeken-highligh/10 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Coba Lagi
        </Button>
      )}
    </div>
  );
}

export function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="bg-white rounded-xl border border-mypeken-light-gray p-5 space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="h-3.5 w-36 bg-mypeken-light-gray/70 rounded" />
            <div className="h-9 w-9 bg-mypeken-light-gray/70 rounded-xl" />
          </div>
          <div className="h-7 w-16 bg-mypeken-light-gray/80 rounded" />
          <div className="h-3 w-48 bg-mypeken-light-gray/60 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="bg-white rounded-xl border border-mypeken-light-gray overflow-hidden animate-pulse">
      <div className="h-10 bg-off-white border-b border-mypeken-light-gray" />
      <div className="divide-y divide-mypeken-light-gray">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="px-4 py-4 flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-3.5 w-44 bg-mypeken-light-gray/80 rounded" />
              <div className="h-3 w-32 bg-mypeken-light-gray/60 rounded" />
            </div>
            <div className="h-6 w-20 bg-mypeken-light-gray/70 rounded-full" />
            <div className="h-8 w-24 bg-mypeken-light-gray/70 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function PaginationBar({
  page,
  totalPages,
  total,
  shown,
  label,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  shown: number;
  label: string;
  onPageChange: (nextPage: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="bg-white rounded-xl border border-mypeken-light-gray px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-mypeken-gray">
      <span>
        Menampilkan {shown} dari {total} {label} (Halaman {page} / {totalPages})
      </span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="bg-white border-mypeken-light-gray cursor-pointer disabled:opacity-50"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Sebelumnya
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="bg-white border-mypeken-light-gray cursor-pointer disabled:opacity-50"
        >
          Berikutnya <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
