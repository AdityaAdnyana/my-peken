"use client";

import { useState } from "react";
import { AlertCircle } from "lucide-react";
import { ApiError } from "../../lib/api";
import { sanitizePhoneInput } from "../../lib/utils";
import {
  SARBAGITA_CITIES,
  createAddress,
  updateAddress,
  type ReverseGeocodeResult,
  type UserAddress,
} from "../../services/address.service";
import { Alert, AlertDescription } from "../ui/alert";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Spinner } from "../ui/spinner";
import { Textarea } from "../ui/textarea";
import { AddressMapPicker } from "./AddressMapPicker";
import { FormField } from "./FormField";
import {
  LABEL_PRESETS,
  createInitialAddressForm,
  mergeReverseGeocode,
  toAddressPayload,
  validateAddressForm,
  type AddressFormErrors,
  type AddressFormState,
} from "./address-form.helpers";

interface AddressFormModalProps {
  address?: UserAddress | null;
  hasAnyAddress: boolean;
  isSolePrimary?: boolean;
  onClose: () => void;
  onSaved: (saved: UserAddress) => void;
}

const inputCls =
  "border-mypeken-light-gray bg-white text-mypeken-black placeholder:text-mypeken-gray/60 dark:bg-white";

export function AddressFormModal({
  address,
  hasAnyAddress,
  isSolePrimary = false,
  onClose,
  onSaved,
}: AddressFormModalProps) {
  const isEditing = Boolean(address);
  const lockPrimary = !isEditing ? !hasAnyAddress : isSolePrimary;

  const [form, setForm] = useState<AddressFormState>(() =>
    createInitialAddressForm(address, hasAnyAddress),
  );
  const [errors, setErrors] = useState<AddressFormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof AddressFormState>(
    key: K,
    value: AddressFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (submitError) setSubmitError("");
  }

  function handleReverseGeocode(result: ReverseGeocodeResult) {
    setForm((prev) => mergeReverseGeocode(prev, result));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    const nextErrors = validateAddressForm(form);
    if (
      Object.keys(nextErrors).length > 0 ||
      form.latitude === null ||
      form.longitude === null
    ) {
      setErrors(nextErrors);
      setSubmitError("Mohon periksa kembali data alamat yang belum sesuai.");
      return;
    }

    const payload = toAddressPayload(form, isEditing, lockPrimary);
    setSubmitting(true);
    setSubmitError("");

    try {
      const saved = address
        ? await updateAddress(address.id, payload)
        : await createAddress(payload);
      onSaved(saved);
    } catch (err) {
      setSubmitError(
        err instanceof ApiError
          ? err.message
          : "Gagal menyimpan alamat. Silakan coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !submitting) onClose();
      }}
    >
      <DialogContent
        showCloseButton={!submitting}
        className="flex max-h-[92vh] max-w-2xl flex-col gap-0 overflow-hidden bg-white p-0 sm:max-w-2xl"
      >
        <DialogHeader className="border-b border-mypeken-light-gray px-5 py-4 pr-12">
          <DialogTitle className="text-base font-bold text-mypeken-black sm:text-lg">
            {isEditing ? "Ubah Alamat Pengiriman" : "Tambah Alamat Baru"}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col overflow-hidden"
          noValidate
        >
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
            {submitError && (
              <Alert
                variant="destructive"
                className="border-red-200 bg-red-50 px-3 py-2.5 text-red-700"
              >
                <AlertCircle className="size-4" aria-hidden="true" />
                <AlertDescription className="text-xs text-red-700">
                  {submitError}
                </AlertDescription>
              </Alert>
            )}

            <FormField
              htmlFor="address-label"
              label="Label Alamat"
              optional
              error={errors.label}
            >
              <div className="flex flex-wrap gap-2">
                {LABEL_PRESETS.map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => updateField("label", preset)}
                    className={
                      form.label === preset
                        ? "rounded-full border-mypeken-brand bg-emerald-50 text-mypeken-brand hover:bg-emerald-50 hover:text-mypeken-brand dark:border-mypeken-brand dark:bg-emerald-50 dark:hover:bg-emerald-50"
                        : "rounded-full border-mypeken-light-gray bg-white text-mypeken-gray hover:border-mypeken-brand hover:bg-white dark:border-mypeken-light-gray dark:bg-white dark:hover:bg-white"
                    }
                  >
                    {preset}
                  </Button>
                ))}
              </div>
              <Input
                id="address-label"
                type="text"
                maxLength={50}
                value={form.label}
                onChange={(e) => updateField("label", e.target.value)}
                placeholder="Contoh: Rumah, Kantor, Kos"
                className={inputCls}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                htmlFor="recipient-name"
                label="Nama Penerima"
                required
                error={errors.recipientName}
              >
                <Input
                  id="recipient-name"
                  type="text"
                  maxLength={100}
                  value={form.recipientName}
                  onChange={(e) => updateField("recipientName", e.target.value)}
                  placeholder="Nama lengkap penerima"
                  className={inputCls}
                />
              </FormField>

              <FormField
                htmlFor="recipient-phone"
                label="Nomor HP Penerima"
                required
                error={errors.recipientPhone}
              >
                <Input
                  id="recipient-phone"
                  type="tel"
                  inputMode="tel"
                  maxLength={15}
                  value={form.recipientPhone}
                  onChange={(e) =>
                    updateField(
                      "recipientPhone",
                      sanitizePhoneInput(e.target.value),
                    )
                  }
                  placeholder="081234567890"
                  className={inputCls}
                />
              </FormField>
            </div>

            <AddressMapPicker
              latitude={form.latitude}
              longitude={form.longitude}
              onChange={(lat, lng) => {
                setForm((prev) => ({ ...prev, latitude: lat, longitude: lng }));
                if (errors.latitude) {
                  setErrors((prev) => ({ ...prev, latitude: undefined }));
                }
                if (submitError) setSubmitError("");
              }}
              onReverseGeocode={handleReverseGeocode}
            />
            {errors.latitude && (
              <p className="text-xs text-destructive">{errors.latitude}</p>
            )}

            <FormField
              htmlFor="street-address"
              label="Alamat Lengkap"
              required
              error={errors.streetAddress}
            >
              <Textarea
                id="street-address"
                rows={3}
                maxLength={300}
                value={form.streetAddress}
                onChange={(e) => updateField("streetAddress", e.target.value)}
                placeholder="Nama jalan, nomor rumah, banjar/gang"
                className={`${inputCls} resize-y`}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                htmlFor="address-district"
                label="Kecamatan"
                required
                error={errors.district}
              >
                <Input
                  id="address-district"
                  type="text"
                  maxLength={100}
                  value={form.district}
                  onChange={(e) => updateField("district", e.target.value)}
                  placeholder="Contoh: Denpasar Barat"
                  className={inputCls}
                />
              </FormField>

              <FormField
                htmlFor="address-city"
                label="Kabupaten / Kota"
                required
                error={errors.city}
              >
                <select
                  id="address-city"
                  value={form.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  className="h-9 w-full rounded-md border border-mypeken-light-gray bg-white px-2.5 py-1 text-sm text-mypeken-black shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="" disabled>
                    Pilih Kabupaten / Kota
                  </option>
                  {SARBAGITA_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField htmlFor="address-province" label="Provinsi">
                <Input
                  id="address-province"
                  type="text"
                  readOnly
                  value={form.province}
                  className="border-mypeken-light-gray bg-neutral-100 text-mypeken-gray dark:bg-neutral-100"
                />
              </FormField>

              <FormField
                htmlFor="address-postal-code"
                label="Kode Pos"
                required
                error={errors.postalCode}
              >
                <Input
                  id="address-postal-code"
                  type="text"
                  inputMode="numeric"
                  maxLength={5}
                  value={form.postalCode}
                  onChange={(e) =>
                    updateField(
                      "postalCode",
                      e.target.value.replace(/\D/g, "").slice(0, 5),
                    )
                  }
                  placeholder="80119"
                  className={inputCls}
                />
              </FormField>
            </div>

            <FormField
              htmlFor="courier-note"
              label="Catatan Kurir / Patokan"
              optional
            >
              <Input
                id="courier-note"
                type="text"
                maxLength={200}
                value={form.courierNote}
                onChange={(e) => updateField("courierNote", e.target.value)}
                placeholder="Contoh: Pagar hitam depan toko bunga"
                className={inputCls}
              />
            </FormField>

            <Label className="cursor-pointer gap-2.5 text-xs font-medium text-mypeken-black">
              <input
                type="checkbox"
                checked={lockPrimary ? true : form.isPrimary}
                disabled={lockPrimary}
                onChange={(e) => updateField("isPrimary", e.target.checked)}
                className="size-4 accent-mypeken-brand disabled:cursor-not-allowed"
              />
              Jadikan sebagai Alamat Utama
              {lockPrimary && (
                <span className="text-[11px] font-normal text-mypeken-gray">
                  (wajib untuk satu-satunya alamat)
                </span>
              )}
            </Label>
          </div>

          <DialogFooter className="border-t border-mypeken-light-gray bg-white px-5 py-3.5">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={submitting}
              className="border-mypeken-light-gray bg-white text-xs font-semibold text-mypeken-black hover:bg-neutral-50 dark:border-mypeken-light-gray dark:bg-white dark:hover:bg-neutral-50 sm:text-sm"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="gap-2 bg-mypeken-cta px-5 text-xs font-semibold text-mypeken-white hover:bg-mypeken-cta/90 sm:text-sm"
            >
              {submitting && <Spinner />}
              {submitting
                ? "Menyimpan..."
                : isEditing
                  ? "Simpan Perubahan"
                  : "Simpan Alamat"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
