export type StatusKyc = "menunggu" | "disetujui" | "ditolak";

export type WilayahSarbagita = "Denpasar" | "Badung" | "Gianyar" | "Tabanan";

export interface PengajuanToko {
  id: string;
  namaToko: string;
  pemilik: string;
  noWa: string;
  deskripsi: string;
  nik: string;
  namaBank: string;
  noRekening: string;
  namaRekening: string;
  provinsi: string;
  kabupaten: WilayahSarbagita;
  alamatLengkap: string;
  koordinat: string;
  dalamSarbagita: boolean;
  logoFile: string;
  fotoKtpFile: string;
  selfieKtpFile: string;
  tanggalDaftar: string;
  status: StatusKyc;
  alasanPenolakan?: string;
}

export type StatusModerasi = "aktif" | "suspended_sementara" | "suspended_permanen";

export type DurasiSuspend = "3 Hari" | "7 Hari" | "14 Hari" | "30 Hari";

export interface DataPengguna {
  id: string;
  nama: string;
  email: string;
  noWa: string;
  kabupaten: WilayahSarbagita;
  punyaToko: boolean;
  tanggalGabung: string;
  status: StatusModerasi;
  durasiSuspend?: string;
  alasanSuspend?: string;
}

export interface DataToko {
  id: string;
  namaToko: string;
  pemilik: string;
  kabupaten: WilayahSarbagita;
  totalProduk: number;
  pesananBerjalan: number;
  status: StatusModerasi;
  durasiSuspend?: string;
  alasanSuspend?: string;
}
