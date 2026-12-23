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

export type StatusKonflik =
  | "menunggu_review"
  | "menunggu_retur"
  | "dana_ke_penjual"
  | "dana_ke_pembeli";

export interface FotoBukti {
  nama: string;
  ukuran: string;
  keterangan: string;
}

export interface PesanMediasi {
  id: string;
  pengirim: "pembeli" | "penjual";
  nama: string;
  pesan: string;
  waktu: string;
}

export interface KasusKonflik {
  id: string;
  noPesanan: string;
  namaProduk: string;
  pembeli: string;
  toko: string;
  totalEscrow: number;
  alasanKomplain: string;
  fotoBukti: FotoBukti[];
  tanggalKomplain: string;
  status: StatusKonflik;
  resiRetur?: string;
  catatanKeputusan?: string;
  riwayatChat: PesanMediasi[];
}

export type StatusModerasi = "aktif" | "suspended_sementara" | "suspended_permanen";

export type DurasiSuspend = "3 Hari" | "7 Hari" | "14 Hari" | "30 Hari";

export interface DataPengguna {
  id: string;
  nama: string;
  email: string;
  noWa: string;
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

export interface DataProduk {
  id: string;
  namaProduk: string;
  namaToko: string;
  kategori: string;
  harga: number;
  stok: number;
}
