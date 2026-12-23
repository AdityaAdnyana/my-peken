"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAdminAuth } from "@/context/AdminAuthContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { isLoggedIn, ready, login } = useAdminAuth();
  const [email, setEmail] = useState("admin@mypeken.id");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");

  useEffect(() => {
    if (ready && isLoggedIn) {
      router.replace("/");
    }
  }, [ready, isLoggedIn, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }
    if (email.trim() !== "admin@mypeken.id" || password !== "admin123") {
      setError("Email atau kata sandi admin tidak sesuai.");
      return;
    }
    setError("");
    login(email.trim());
    router.replace("/");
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
            className="w-full h-10 bg-mypeken-brand hover:bg-mypeken-brand/90 text-white font-semibold cursor-pointer"
          >
            Masuk ke Panel Admin
          </Button>
        </form>
      </div>
    </div>
  );
}
