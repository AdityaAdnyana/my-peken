"use client";

import { useState } from "react";
import Image from "next/image";
import { ExternalLink, Eye, Image as ImageIcon, ImageOff } from "lucide-react";
import ModalBox from "@/components/admin/common/ModalBox";
import { resolveAssetUrl } from "@/lib/api";

export interface PreviewFotoTarget {
  judul: string;
  file: string;
}

export function KycDokumenGrid({
  dokumen,
  onPreview,
}: {
  dokumen: PreviewFotoTarget[];
  onPreview: (target: PreviewFotoTarget) => void;
}) {
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  return (
    <div className="space-y-2">
      <p className="text-xs font-bold text-mypeken-black">
        Dokumen & Foto Terunggah (Klik untuk memperbesar)
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {dokumen.map((dok) => {
          const fullUrl = resolveAssetUrl(dok.file);
          const failed = !fullUrl || brokenUrls[fullUrl];
          return (
            <button
              key={dok.judul}
              type="button"
              onClick={() => onPreview(dok)}
              className="group rounded-xl border border-mypeken-light-gray bg-off-white p-2.5 text-left space-y-2 hover:border-mypeken-brand transition-colors cursor-pointer"
            >
              <div className="relative h-28 w-full rounded-lg overflow-hidden bg-white border border-mypeken-light-gray/70 flex items-center justify-center">
                {failed ? (
                  <ImageIcon className="h-7 w-7 text-mypeken-brand/70" />
                ) : (
                  <Image
                    src={fullUrl}
                    alt={dok.judul}
                    width={320}
                    height={180}
                    unoptimized
                    onError={() => setBrokenUrls((prev) => ({ ...prev, [fullUrl]: true }))}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform"
                  />
                )}
                <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-medium text-white">
                  <Eye className="h-3 w-3" /> Lihat
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-mypeken-black">{dok.judul}</p>
                <p className="text-[11px] text-mypeken-gray truncate">{dok.file}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function FotoPreviewModal({
  target,
  onTutup,
}: {
  target: PreviewFotoTarget | null;
  onTutup: () => void;
}) {
  const [failedUrl, setFailedUrl] = useState("");

  if (!target) return null;

  const fullUrl = resolveAssetUrl(target.file);
  const gambarGagal = !fullUrl || failedUrl === fullUrl;

  return (
    <ModalBox
      terbuka={Boolean(target)}
      judul={`Pratinjau ${target.judul}`}
      onTutup={onTutup}
      lebar="xl"
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-mypeken-light-gray bg-off-white overflow-hidden flex items-center justify-center min-h-64 p-3">
          {gambarGagal ? (
            <div className="text-center space-y-2 py-8 px-4">
              <ImageOff className="h-10 w-10 mx-auto text-mypeken-gray" />
              <p className="text-sm font-semibold text-mypeken-black">
                Gambar tidak dapat ditampilkan
              </p>
              <p className="text-xs text-mypeken-gray break-all">{target.file}</p>
            </div>
          ) : (
            <Image
              src={fullUrl}
              alt={target.judul}
              width={900}
              height={600}
              unoptimized
              onError={() => setFailedUrl(fullUrl)}
              className="max-h-[60vh] w-auto h-auto object-contain rounded-lg"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-mypeken-gray">
          <span className="truncate max-w-md">{target.file}</span>
          {fullUrl && (
            <a
              href={fullUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-mypeken-brand hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Buka di Tab Baru
            </a>
          )}
        </div>
      </div>
    </ModalBox>
  );
}
