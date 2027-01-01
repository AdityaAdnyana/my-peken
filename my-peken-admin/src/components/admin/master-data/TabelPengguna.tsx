"use client";

import { StatusModerasiBadge, TombolModerasi } from "./ModerasiKolom";
import { DataPengguna } from "@/data/types";

interface TabelPenggunaProps {
  daftar: DataPengguna[];
  totalData: number;
  busyId?: string;
  onSuspend: (pengguna: DataPengguna) => void;
  onAktifkan: (id: string) => void;
  onHapus: (pengguna: DataPengguna) => void;
}

export default function TabelPengguna({
  daftar,
  totalData,
  busyId = "",
  onSuspend,
  onAktifkan,
  onHapus,
}: TabelPenggunaProps) {
  return (
    <div className="bg-white rounded-xl border border-mypeken-light-gray overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-off-white text-xs text-mypeken-gray border-b border-mypeken-light-gray">
            <tr>
              <th className="px-4 py-3 font-semibold">Nama & Email</th>
              <th className="px-4 py-3 font-semibold">Wilayah</th>
              <th className="px-4 py-3 font-semibold">No. WA</th>
              <th className="px-4 py-3 font-semibold">Peran</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mypeken-light-gray">
            {daftar.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-mypeken-gray">
                  Tidak ada data pengguna yang sesuai filter.
                </td>
              </tr>
            ) : (
              daftar.map((item) => (
                <tr key={item.id} className="hover:bg-off-white/70">
                  <td className="px-4 py-3.5">
                    <p className="font-semibold text-mypeken-black">{item.nama}</p>
                    <p className="text-xs text-mypeken-gray">
                      {item.email} | {item.tanggalGabung}
                    </p>
                  </td>
                  <td className="px-4 py-3.5 text-mypeken-black">{item.kabupaten}, Bali</td>
                  <td className="px-4 py-3.5 text-mypeken-black">{item.noWa}</td>
                  <td className="px-4 py-3.5 text-mypeken-black">
                    {item.punyaToko ? "Pembeli & Penjual" : "Pembeli"}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusModerasiBadge status={item.status} durasi={item.durasiSuspend} />
                  </td>
                  <td className="px-4 py-3.5">
                    <TombolModerasi
                      status={item.status}
                      busy={busyId === item.id}
                      onSuspend={() => onSuspend(item)}
                      onAktifkan={() => onAktifkan(item.id)}
                      onHapus={() => onHapus(item)}
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 bg-off-white border-t border-mypeken-light-gray text-xs text-mypeken-gray">
        Menampilkan {daftar.length} dari {totalData} pengguna
      </div>
    </div>
  );
}
