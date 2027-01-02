import type { SellerKycStatus } from "../../../lib/kyc-api";
import type { SelectOption } from "./use-fetch-options";

export const KYC_STEPS = [
  { step: 1, label: "Data dikirim" },
  { step: 2, label: "Verifikasi Admin" },
  { step: 3, label: "Toko Aktif" },
] as const;

export function resolveKycStatusCopy(status: SellerKycStatus | null, storeName?: string) {
  if (status === "APPROVED") {
    return {
      title: "Pengajuan Toko Disetujui & Toko Aktif",
      desc: `Selamat! Data profil toko${storeName ? ` (${storeName})` : ""}, KYC, dan lokasi Anda telah disetujui oleh Admin MyPeken. Toko Anda kini sudah aktif.`,
      info: "Toko Anda sudah tampil di MyPeken. Anda dapat langsung mengelola produk di Dashboard Seller.",
      progress: "w-full",
    };
  }
  if (status === "REJECTED") {
    return {
      title: "Pengajuan Toko Ditolak",
      desc: `Mohon maaf, pengajuan toko${storeName ? ` (${storeName})` : ""} belum memenuhi syarat verifikasi. Silakan perbaiki sesuai catatan Admin di bawah.`,
      info: "Anda dapat langsung memperbaiki data dan mengunggah ulang dokumen melalui tombol Ajukan Ulang KYC.",
      progress: "w-1/2",
    };
  }
  if (status === "PENDING") {
    return {
      title: "Pengajuan Toko Menunggu Verifikasi Admin",
      desc: `Data profil toko${storeName ? ` (${storeName})` : ""}, KYC, dan lokasi Anda sudah diterima dan sedang diperiksa Tim Admin MyPeken (Maksimal 1 x 24 Jam Kerja).`,
      info: "Sambil menunggu persetujuan toko, Anda tetap dapat menggunakan akun ini untuk berbelanja produk UMKM lainnya di MyPeken.",
      progress: "w-1/2",
    };
  }
  return {
    title: "Belum Ada Pengajuan KYC Toko",
    desc: "Anda belum mengirimkan pendaftaran profil & dokumen KYC toko. Lengkapi formulir pendaftaran untuk mulai berjualan di MyPeken.",
    info: "Siapkan foto KTP, selfie memegang KTP, logo toko, dan nomor rekening bank pencairan sebelum mendaftar.",
    progress: "w-0",
  };
}

export interface KycFormData {
  namaToko: string;
  nomorTelepon: string;
  deskripsiToko: string;
  nik: string;
  bank: string;
  nomorRekening: string;
  namaPemilik: string;
  provinsi: string;
  kabupaten: string;
  alamatLengkap: string;
}

export type UploadKey = "logoToko" | "fotoKtp" | "selfieKtp";
export type FieldKey = keyof KycFormData | UploadKey;

export interface FileEntry {
  file: File | null;
  preview: string | null;
}

export const INITIAL_FORM: KycFormData = {
  namaToko: "",
  nomorTelepon: "",
  deskripsiToko: "",
  nik: "",
  bank: "",
  nomorRekening: "",
  namaPemilik: "",
  provinsi: "Provinsi Bali",
  kabupaten: "",
  alamatLengkap: "",
};

export const EMPTY_FILES: Record<UploadKey, FileEntry> = {
  logoToko: { file: null, preview: null },
  fotoKtp: { file: null, preview: null },
  selfieKtp: { file: null, preview: null },
};

export const FIELD_ORDER: Array<{ key: FieldKey; id: string }> = [
  { key: "namaToko", id: "nama-toko" },
  { key: "nomorTelepon", id: "nomor-telepon" },
  { key: "deskripsiToko", id: "deskripsi-toko" },
  { key: "logoToko", id: "logo-toko-btn" },
  { key: "nik", id: "nik" },
  { key: "fotoKtp", id: "foto-ktp-btn" },
  { key: "selfieKtp", id: "selfie-ktp-btn" },
  { key: "bank", id: "pilih-bank" },
  { key: "nomorRekening", id: "nomor-rekening" },
  { key: "namaPemilik", id: "nama-pemilik" },
  { key: "kabupaten", id: "kabupaten" },
  { key: "alamatLengkap", id: "alamat-toko" },
];

export const PHONE_RE = /^(\+62|62|0)8[1-9][0-9]{7,11}$/;

export function resolveOptionLabel(options: SelectOption[], value: string): string {
  return options.find((opt) => opt.value === value)?.label ?? value;
}

export function validateKyc(
  data: KycFormData,
  files: Record<UploadKey, FileEntry>,
): Partial<Record<FieldKey, string>> {
  const errs: Partial<Record<FieldKey, string>> = {};
  if (data.namaToko.trim().length < 3) errs.namaToko = "Nama toko minimal 3 karakter.";
  if (!PHONE_RE.test(data.nomorTelepon.trim())) {
    errs.nomorTelepon = "Masukkan nomor HP aktif Indonesia (contoh: 081234567890).";
  }
  if (data.deskripsiToko.trim().length < 10) {
    errs.deskripsiToko = "Deskripsi singkat minimal 10 karakter.";
  }
  if (!files.logoToko.file) errs.logoToko = "Foto/logo toko wajib diunggah.";
  if (!/^\d{16}$/.test(data.nik)) errs.nik = "NIK wajib terdiri dari 16 digit angka.";
  if (!files.fotoKtp.file) errs.fotoKtp = "Foto KTP wajib diunggah.";
  if (!files.selfieKtp.file) errs.selfieKtp = "Foto selfie dengan KTP wajib diunggah.";
  if (!data.bank) errs.bank = "Silakan pilih bank pencairan.";
  if (!/^\d{8,20}$/.test(data.nomorRekening)) {
    errs.nomorRekening = "Nomor rekening harus 8-20 digit angka.";
  }
  if (data.namaPemilik.trim().length < 3) {
    errs.namaPemilik = "Nama pemilik rekening minimal 3 karakter.";
  }
  if (!data.kabupaten) errs.kabupaten = "Silakan pilih kabupaten/kota di Bali.";
  if (data.alamatLengkap.trim().length < 10) {
    errs.alamatLengkap = "Alamat lengkap toko minimal 10 karakter.";
  }
  return errs;
}
