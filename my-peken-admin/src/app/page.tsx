import AdminShell from "@/components/admin/layout/AdminShell";

export default function HomePage() {
  return (
    <AdminShell
      judul="Dashboard Admin"
      deskripsi="Ringkasan verifikasi toko baru, resolusi konflik, dan moderasi ekosistem MyPeken."
      breadcrumb="Ringkasan"
    >
      <div className="bg-white rounded-xl border border-mypeken-light-gray p-6 shadow-xs">
        <p className="text-sm font-semibold text-mypeken-black">
          Selamat datang di Panel Admin MyPeken
        </p>
        <p className="text-xs text-mypeken-gray mt-1">
          Pilih menu di sebelah kiri untuk mengelola persetujuan toko baru, resolusi konflik, dan master data.
        </p>
      </div>
    </AdminShell>
  );
}
