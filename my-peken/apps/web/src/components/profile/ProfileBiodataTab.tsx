"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { ApiError } from "../../lib/api";
import { sanitizePhoneInput } from "../../lib/utils";
import {
  INDONESIA_PHONE_REGEX,
  SARBAGITA_CITIES,
} from "../../services/address.service";
import {
  updateMyProfile,
  type UserProfile,
} from "../../services/profile.service";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { Skeleton } from "../ui/skeleton";
import { Spinner } from "../ui/spinner";
import { ErrorRetryState } from "./ErrorRetryState";
import { FormField } from "./FormField";

interface ProfileBiodataTabProps {
  profile: UserProfile | undefined;
  isLoading: boolean;
  error: Error | undefined;
  onRetry: () => void;
  onUpdated: (profile: UserProfile) => void;
}

const inputCls =
  "border-mypeken-light-gray bg-white text-mypeken-black placeholder:text-mypeken-gray/60 dark:bg-white";

function BiodataForm({
  profile,
  onUpdated,
}: {
  profile: UserProfile;
  onUpdated: (profile: UserProfile) => void;
}) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone ?? "");
  const [city, setCity] = useState(profile.city ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (saving) return;

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanCity = city.trim();

    if (cleanName.length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      setSuccess("");
      return;
    }
    if (cleanPhone && !INDONESIA_PHONE_REGEX.test(cleanPhone)) {
      setError("Masukkan nomor HP Indonesia yang valid (contoh: 081234567890).");
      setSuccess("");
      return;
    }
    if (cleanCity && cleanCity.length < 2) {
      setError("Nama kota minimal 2 karakter.");
      setSuccess("");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const updated = await updateMyProfile({
        fullName: cleanName,
        ...(cleanPhone ? { phone: cleanPhone } : {}),
        ...(cleanCity ? { city: cleanCity } : {}),
      });
      onUpdated(updated);
      setSuccess("Profil berhasil diperbarui.");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Gagal memperbarui profil. Silakan coba lagi.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {error && (
        <Alert
          variant="destructive"
          className="border-red-200 bg-red-50 px-3.5 py-2.5 text-red-700"
        >
          <AlertCircle className="size-4" aria-hidden="true" />
          <AlertDescription className="text-xs text-red-700">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert
          role="status"
          className="border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-mypeken-brand"
        >
          <CheckCircle2 className="size-4" aria-hidden="true" />
          <AlertDescription className="text-xs text-mypeken-brand">
            {success}
          </AlertDescription>
        </Alert>
      )}

      <section className="space-y-4">
        <h2 className="text-sm font-bold text-mypeken-black sm:text-base">
          Ubah Biodata Diri
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            htmlFor="profile-full-name"
            label="Nama Lengkap"
            className="sm:col-span-2"
          >
            <Input
              id="profile-full-name"
              type="text"
              maxLength={100}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (success) setSuccess("");
              }}
              className={inputCls}
            />
          </FormField>

          <FormField
            htmlFor="profile-city"
            label="Kota / Kabupaten Domisili"
          >
            <Input
              id="profile-city"
              type="text"
              list="sarbagita-city-options"
              maxLength={60}
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                if (success) setSuccess("");
              }}
              placeholder="Contoh: Denpasar"
              className={inputCls}
            />
            <datalist id="sarbagita-city-options">
              {SARBAGITA_CITIES.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </FormField>
        </div>
      </section>

      <Separator className="bg-mypeken-light-gray" />

      <section className="space-y-4">
        <h2 className="text-sm font-bold text-mypeken-black sm:text-base">
          Kontak Akun
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField htmlFor="profile-email" label="Email">
            <Input
              id="profile-email"
              type="email"
              readOnly
              value={profile.email}
              className="border-mypeken-light-gray bg-neutral-100 text-mypeken-gray dark:bg-neutral-100"
            />
          </FormField>

          <FormField htmlFor="profile-phone" label="Nomor HP">
            <Input
              id="profile-phone"
              type="tel"
              inputMode="tel"
              maxLength={15}
              value={phone}
              onChange={(e) => {
                setPhone(sanitizePhoneInput(e.target.value));
                if (success) setSuccess("");
              }}
              placeholder="081234567890"
              className={inputCls}
            />
          </FormField>
        </div>
      </section>

      <Separator className="bg-mypeken-light-gray" />

      <div className="flex justify-end">
        <Button
          type="submit"
          disabled={saving}
          className="h-10 gap-2 bg-mypeken-brand px-5 text-sm font-semibold text-white hover:bg-mypeken-brand/90"
        >
          {saving && <Spinner />}
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}

export function ProfileBiodataTab({
  profile,
  isLoading,
  error,
  onRetry,
  onUpdated,
}: ProfileBiodataTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-10 w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton className="h-10" />
          <Skeleton className="h-10" />
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <ErrorRetryState
        message={error?.message || "Gagal memuat data profil pengguna."}
        onRetry={onRetry}
      />
    );
  }

  return (
    <BiodataForm
      key={`${profile.id}-${profile.updatedAt}`}
      profile={profile}
      onUpdated={onUpdated}
    />
  );
}
