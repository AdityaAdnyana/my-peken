"use client";

import { ChevronDown, Loader2, RotateCcw } from "lucide-react";
import type { SelectOption } from "./use-fetch-options";

export { UploadBox, type UploadBoxProps } from "./kyc-upload-box";

const fieldCls =
  "w-full rounded-lg border border-mypeken-light-gray bg-white px-3 py-2 text-sm text-neutral-800 placeholder:text-neutral-500 transition-colors focus-visible:border-mypeken-brand focus-visible:ring-3 focus-visible:ring-mypeken-brand/20 focus-visible:outline-none read-only:bg-neutral-50 read-only:text-neutral-600";

export interface InputFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  hint?: string;
  counter?: string;
  counterValid?: boolean;
  error?: string;
  type?: "text" | "tel";
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  maxLength?: number;
  readOnly?: boolean;
  required?: boolean;
  hideLabel?: boolean;
  multiline?: boolean;
  rows?: number;
}

export function InputField({
  id, name, label, value, onChange, onBlur, placeholder, hint, counter,
  counterValid = false, error, type = "text", inputMode, maxLength,
  readOnly = false, required = false, hideLabel = false, multiline = false, rows = 3,
}: InputFieldProps) {
  const counterNode = counter ? (
    <span className={`shrink-0 text-xs ${counterValid ? "font-medium text-emerald-700" : "text-neutral-500"}`}>
      {counter}
    </span>
  ) : null;

  const shared = {
    id,
    name,
    value,
    placeholder,
    maxLength,
    readOnly,
    onBlur,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange?.(e.target.value),
  };

  const borderCls = error ? "border-red-600" : "";

  return (
    <div className="flex flex-col gap-1.5">
      <div className={hideLabel ? "sr-only" : "flex items-center justify-between gap-2"}>
        <label htmlFor={id} className="text-sm font-medium text-neutral-800">
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        {!hideLabel && counterNode}
      </div>

      {multiline ? (
        <textarea {...shared} rows={rows} className={`${fieldCls} ${borderCls} resize-y`} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} className={`${fieldCls} ${borderCls}`} />
      )}

      {(hint || error || (hideLabel && counterNode)) && (
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            {hint && <p className="text-xs text-neutral-500">{hint}</p>}
            {error && <p className="text-xs text-red-600">{error}</p>}
          </div>
          {hideLabel && counterNode}
        </div>
      )}
    </div>
  );
}

export interface SelectFieldProps {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  onBlur?: () => void;
  loading?: boolean;
  fetchError?: string | null;
  onRetry?: () => void;
  error?: string;
  required?: boolean;
  hideLabel?: boolean;
}

export function SelectField({
  id, name, label, placeholder, value, options, onChange, onBlur,
  loading = false, fetchError = null, onRetry, error,
  required = false, hideLabel = false,
}: SelectFieldProps) {
  const activeError = fetchError || error;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm font-medium text-neutral-800"}>
        {label}
        {required && <span className="ml-0.5 text-red-600">*</span>}
      </label>

      <div className="relative">
        <select
          id={id}
          name={name}
          value={loading ? "" : value}
          disabled={loading || Boolean(fetchError)}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          className={`${fieldCls} ${activeError ? "border-red-600" : ""} appearance-none pr-9 disabled:bg-neutral-50 disabled:text-neutral-500 ${loading ? "text-transparent" : ""}`}
        >
          <option value="">{loading ? `Memuat ${label.toLowerCase()}...` : placeholder}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
        {loading ? (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-between rounded-lg bg-neutral-50 px-3">
            <span className="h-3.5 w-2/3 animate-pulse rounded bg-neutral-200" />
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-neutral-500" />
          </div>
        ) : (
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-neutral-500" />
        )}
      </div>

      {fetchError ? (
        <div className="flex items-center justify-between gap-2 rounded-md bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
          <span>{fetchError}</span>
          {onRetry && (
            <button type="button" onClick={onRetry} className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded font-semibold underline hover:text-red-900">
              <RotateCcw className="h-3 w-3" />
              Coba Lagi
            </button>
          )}
        </div>
      ) : (
        error && <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}
