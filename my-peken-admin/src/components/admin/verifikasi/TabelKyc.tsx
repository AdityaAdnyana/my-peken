"use client";

import { AlertTriangle, CheckCircle2, FileText } from "lucide-react";
import StatusBadge from "@/components/admin/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { PengajuanToko } from "@/data/types";

interface TabelKycProps {
  daftar: PengajuanToko[];
  totalData: number;
  busyId?: string;
  onSetujui: (id: string) => void;
  onDetail?: (toko: PengajuanToko) => void;
  onTolak?: (toko: PengajuanToko) => void;
}

export default function TabelKyc({
  daftar,
  totalData,
  busyId = "",
  onSetujui,
  onDetail,
  onTolak,
}: TabelKycProps) {
  return (
    <div className="bg-white rounded-xl border border-mypeken-light-gray overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-off-white text-xs text-mypeken-gray border-b border-mypeken-light-gray">
            <tr>
              <th className="px-4 py-3 font-semibold">Toko & Pemilik</th>
              <th className="px-4 py-3 font-semibold">Wilayah</th>
              <th className="px-4 py-3 font-semibold">Rekening Bank</th>
              <th className="px-4 py-3 font-semibold">Dokumen</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mypeken-light-gray">
            {daftar.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-sm text-mypeken-gray">
                  Tidak ada pengajuan toko yang sesuai filter.
                </td>
              </tr>
            ) : (
              daftar.map((item) => {
                const rekeningCocok =
                  item.pemilik.toLowerCase() === item.namaRekening.toLowerCase();
                const isBusy = busyId === item.id;
                return (
                  <tr key={item.id} className="hover:bg-off-white/70">
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-mypeken-black">{item.namaToko}</p>
                      <p className="text-xs text-mypeken-gray">
                        {item.pemilik} | {item.tanggalDaftar}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 text-mypeken-black">{item.kabupaten}, Bali</td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-mypeken-black">{item.namaBank}</p>
                      <p className="text-xs text-mypeken-gray">{item.namaRekening}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      {item.status === "disetujui" ? (
                        <span className="inline-flex items-center gap-1 text-mypeken-brand font-medium">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Lengkap
                        </span>
                      ) : !rekeningCocok ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 font-semibold">
                          <AlertTriangle className="h-3.5 w-3.5" /> Rekening beda
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-mypeken-black">
                          <FileText className="h-3.5 w-3.5" /> KTP / GPS
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        label={
                          item.status === "disetujui"
                            ? "Disetujui"
                            : item.status === "ditolak"
                              ? "Ditolak"
                              : "Menunggu"
                        }
                        warna={
                          item.status === "disetujui"
                            ? "hijau"
                            : item.status === "ditolak"
                              ? "merah"
                              : "kuning"
                        }
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        {onDetail && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onDetail(item)}
                            className="bg-white border-mypeken-light-gray cursor-pointer"
                          >
                            Detail
                          </Button>
                        )}
                        {item.status === "menunggu" && (
                          <>
                            <Button
                              size="sm"
                              disabled={isBusy}
                              onClick={() => onSetujui(item.id)}
                              className="bg-mypeken-brand hover:bg-mypeken-brand/90 text-white cursor-pointer"
                            >
                              {isBusy ? "Proses..." : "Setujui"}
                            </Button>
                            {onTolak && (
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isBusy}
                                onClick={() => onTolak(item)}
                                className="bg-white border-mypeken-highligh text-mypeken-highligh hover:bg-mypeken-highligh/10 cursor-pointer"
                              >
                                Tolak
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 bg-off-white border-t border-mypeken-light-gray text-xs text-mypeken-gray">
        Menampilkan {daftar.length} dari {totalData} pengajuan toko
      </div>
    </div>
  );
}
