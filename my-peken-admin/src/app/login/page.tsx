"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { ApiError } from "@/lib/api";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLoggedIn, ready, login } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && isLoggedIn) {
      router.replace("/");
    }
  }, [ready, isLoggedIn, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      await login(cleanEmail, password);
      router.replace("/");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Gagal memproses login. Silakan coba lagi.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-off-white p-4">
      <div className="w-full max-w-md bg-white rounded-xl border border-mypeken-light-gray p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col items-center text-center gap-2">
          <div className="h-12 w-12 rounded-xl bg-mypeken-brand text-white flex items-center justify-center font-heading font-bold text-lg">
            MP
          </div>
          <h1 className="text-xl font-bold text-mypeken-black">
            Login Admin <span className="text-mypeken-brand">MyPeken</span>
          </h1>
          <p className="text-xs text-mypeken-gray">
            Akses khusus pengelola Marketplace UMKM Bali
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email Admin</Label>
            <div className="relative">
              <Mail className="h-4 w-4 text-mypeken-gray absolute left-3 top-2.5" />
              <Input
                id="email"
                type="email"
                value={email}
                disabled={submitting}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@mypeken.id"
                className="pl-9 border-mypeken-light-gray bg-white dark:bg-white"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Kata Sandi</Label>
            <div className="relative">
              <Lock className="h-4 w-4 text-mypeken-gray absolute left-3 top-2.5" />
              <Input
                id="password"
                type="password"
                value={password}
                disabled={submitting}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="pl-9 border-mypeken-light-gray bg-white dark:bg-white"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs font-medium text-mypeken-highligh bg-mypeken-highligh/10 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-10 bg-mypeken-brand hover:bg-mypeken-brand/90 text-white font-semibold cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Memverifikasi...
              </span>
            ) : (
              "Masuk ke Panel Admin"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
