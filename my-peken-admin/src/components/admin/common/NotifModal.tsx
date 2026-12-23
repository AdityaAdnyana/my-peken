"use client";

import Link from "next/link";
import ModalBox from "./ModalBox";

interface NotifModalProps {
  terbuka: boolean;
  onTutup: () => void;
  jumlahKyc: number;
  jumlahKonflik: number;
}

export default function NotifModal({
  terbuka,
  onTutup,
  jumlahKyc,
  jumlahKonflik,
}: NotifModalProps) {
  return (
    <ModalBox terbuka={terbuka} judul="Ringkasan Antrean Admin" onTutup={onTutup} lebar="md">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 rounded-xl border border-mypeken-light-gray p-3.5">
          <div>
            <p className="text-sm font-semibold text-mypeken-black">
              {jumlahKyc} Pengajuan Toko Baru
            </p>
            <p className="text-xs text-mypeken-gray">Menunggu verifikasi KYC toko</p>
          </div>
          <Link
            href="/verifikasi-toko"
            onClick={onTutup}
            className="text-xs font-semibold text-mypeken-brand border border-mypeken-brand px-3 py-1.5 rounded-lg hover:bg-mypeken-brand/10"
          >
            Buka
          </Link>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-mypeken-light-gray p-3.5">
          <div>
            <p className="text-sm font-semibold text-mypeken-black">
              {jumlahKonflik} Kasus Konflik Aktif
            </p>
            <p className="text-xs text-mypeken-gray">Menunggu keputusan atau retur barang</p>
          </div>
          <Link
            href="/resolusi-konflik"
            onClick={onTutup}
            className="text-xs font-semibold text-mypeken-brand border border-mypeken-brand px-3 py-1.5 rounded-lg hover:bg-mypeken-brand/10"
          >
            Buka
          </Link>
        </div>
      </div>
    </ModalBox>
  );
}
