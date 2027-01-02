import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileContent } from "../../components/profile/ProfileContent";

export const metadata: Metadata = {
  title: "Pengaturan Profil - MyPeken",
  description: "Kelola biodata diri dan buku alamat pengiriman MyPeken Anda.",
};

export default function ProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="py-10 text-center text-sm text-mypeken-gray">
          Memuat pengaturan profil...
        </div>
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
