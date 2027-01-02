"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { CloudUpload, ImageIcon, Trash2 } from "lucide-react";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp"]);

const pickBtnCls =
  "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#f5ba45] px-3.5 py-2 text-xs font-semibold text-[#2a210d] transition-colors hover:bg-[#eab036]";

const dropzoneCls =
  "flex flex-col items-center justify-center gap-2.5 rounded-xl border border-mypeken-light-gray bg-white text-center transition-colors data-[dragging=true]:border-dashed data-[dragging=true]:border-mypeken-brand data-[dragging=true]:bg-emerald-50/40 data-[invalid=true]:border-red-600";

export interface UploadBoxProps {
  id: string;
  label: string;
  hint: string;
  file: File | null;
  previewUrl: string | null;
  onFileSelect: (file: File) => void;
  onRemove: () => void;
  error?: string;
  variant?: "large" | "compact";
  required?: boolean;
}

export function UploadBox({
  id,
  label,
  hint,
  file,
  previewUrl,
  onFileSelect,
  onRemove,
  error,
  variant = "compact",
  required = false,
}: UploadBoxProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const activeError = fileError || error;
  const sizeCls =
    variant === "large"
      ? "min-h-40 p-5 min-[480px]:min-h-44 xl:min-h-52"
      : "min-h-32 p-3.5";

  function processFile(candidate?: File | null) {
    if (!candidate) return;
    if (!ALLOWED_MIME.has(candidate.type)) {
      setFileError("Format file harus .JPG, .JPEG, .PNG, atau .WEBP.");
      return;
    }
    if (candidate.size === 0 || candidate.size > MAX_FILE_BYTES) {
      setFileError("Ukuran file tidak valid atau melebihi batas 5MB.");
      return;
    }
    setFileError(null);
    onFileSelect(candidate);
  }

  function handleRemove() {
    setFileError(null);
    if (inputRef.current) inputRef.current.value = "";
    onRemove();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-neutral-800">
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>

      <input
        ref={inputRef}
        id={id}
        type="file"
        tabIndex={-1}
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        onChange={(e) => processFile(e.target.files?.[0])}
        className="sr-only"
      />

      <div
        data-dragging={dragging}
        data-invalid={Boolean(activeError)}
        onClick={() => { if (!file) inputRef.current?.click(); }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          processFile(e.dataTransfer.files?.[0]);
        }}
        className={`${dropzoneCls} ${sizeCls} ${!file ? "cursor-pointer" : ""}`}
      >
        {!file ? (
          <>
            {variant === "large" && (
              <ImageIcon className="h-9 w-9 text-neutral-800" strokeWidth={1.75} />
            )}
            <p className="text-xs font-medium text-neutral-700">{hint}</p>
            <button
              id={`${id}-btn`}
              type="button"
              onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
              className={pickBtnCls}
            >
              <CloudUpload className="h-3.5 w-3.5" />
              Pilih Foto
            </button>
          </>
        ) : (
          <div className="flex w-full flex-col items-center gap-2">
            {previewUrl && (
              <Image
                src={previewUrl}
                alt={`Pratinjau ${label}`}
                width={80}
                height={56}
                unoptimized
                className="h-14 w-20 rounded border border-neutral-200 object-cover"
              />
            )}
            <p className="max-w-full truncate text-xs font-medium text-neutral-800" title={file.name}>
              {file.name} ({(file.size / 1048576).toFixed(2)} MB)
            </p>
            <div className="flex items-center gap-2">
              <button
                id={`${id}-btn`}
                type="button"
                onClick={() => inputRef.current?.click()}
                className={pickBtnCls}
              >
                Ganti
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus
              </button>
            </div>
          </div>
        )}
      </div>

      {activeError && <p className="text-xs text-red-600">{activeError}</p>}
    </div>
  );
}
