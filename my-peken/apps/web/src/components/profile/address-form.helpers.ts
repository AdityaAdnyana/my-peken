import {
  INDONESIA_PHONE_REGEX,
  SARBAGITA_PROVINCE,
  isWithinSarbagitaBounds,
  normalizeSarbagitaCity,
  type AddressPayload,
  type ReverseGeocodeResult,
  type UserAddress,
} from "../../services/address.service";

export const LABEL_PRESETS = ["Rumah", "Kantor", "Kos"] as const;

export interface AddressFormState {
  label: string;
  recipientName: string;
  recipientPhone: string;
  streetAddress: string;
  district: string;
  city: string;
  province: string;
  postalCode: string;
  latitude: number | null;
  longitude: number | null;
  courierNote: string;
  isPrimary: boolean;
}

export type AddressFormErrors = Partial<Record<keyof AddressFormState, string>>;

export function createInitialAddressForm(
  address: UserAddress | null | undefined,
  hasAnyAddress: boolean,
): AddressFormState {
  return {
    label: address?.label ?? "",
    recipientName: address?.recipientName ?? "",
    recipientPhone: address?.recipientPhone ?? "",
    streetAddress: address?.streetAddress ?? "",
    district: address?.district ?? "",
    city: address?.city ?? "",
    province: address?.province ?? SARBAGITA_PROVINCE,
    postalCode: address?.postalCode ?? "",
    latitude: address?.latitude ?? null,
    longitude: address?.longitude ?? null,
    courierNote: address?.courierNote ?? "",
    isPrimary: address ? address.isPrimary : !hasAnyAddress,
  };
}

export function mergeReverseGeocode(
  prev: AddressFormState,
  result: ReverseGeocodeResult,
): AddressFormState {
  const detectedCity = result.address.city
    ? normalizeSarbagitaCity(result.address.city)
    : null;

  return {
    ...prev,
    streetAddress:
      result.address.road || result.shortAddress || prev.streetAddress,
    district: result.address.suburb || result.address.village || prev.district,
    city: detectedCity ?? prev.city,
    postalCode:
      result.address.postalCode && /^\d{5}$/.test(result.address.postalCode)
        ? result.address.postalCode
        : prev.postalCode,
  };
}

export function validateAddressForm(form: AddressFormState): AddressFormErrors {
  const next: AddressFormErrors = {};
  const labelTrimmed = form.label.trim();

  if (labelTrimmed && labelTrimmed.length < 2) {
    next.label = "Label alamat minimal 2 karakter.";
  }
  if (form.recipientName.trim().length < 2) {
    next.recipientName = "Nama penerima minimal 2 karakter.";
  }
  if (!INDONESIA_PHONE_REGEX.test(form.recipientPhone.trim())) {
    next.recipientPhone = "Masukkan nomor HP Indonesia yang valid.";
  }
  if (form.streetAddress.trim().length < 5) {
    next.streetAddress = "Detail alamat minimal 5 karakter.";
  }
  if (form.district.trim().length < 2) {
    next.district = "Kecamatan wajib diisi.";
  }
  if (!normalizeSarbagitaCity(form.city)) {
    next.city = "Pilih kabupaten/kota di wilayah Sarbagita.";
  }
  if (!/^\d{5}$/.test(form.postalCode.trim())) {
    next.postalCode = "Kode pos harus 5 digit angka.";
  }
  if (form.latitude === null || form.longitude === null) {
    next.latitude = "Titik pin lokasi pada peta wajib dipilih.";
  } else if (!isWithinSarbagitaBounds(form.latitude, form.longitude)) {
    next.latitude = "Titik pin peta harus berada di wilayah Sarbagita.";
  }

  return next;
}

export function toAddressPayload(
  form: AddressFormState,
  isEditing: boolean,
  lockPrimary: boolean,
): AddressPayload {
  const labelTrimmed = form.label.trim();
  return {
    ...(isEditing
      ? { label: labelTrimmed }
      : labelTrimmed
        ? { label: labelTrimmed }
        : {}),
    recipientName: form.recipientName.trim(),
    recipientPhone: form.recipientPhone.trim(),
    streetAddress: form.streetAddress.trim(),
    district: form.district.trim(),
    city: form.city,
    province: form.province.trim(),
    postalCode: form.postalCode.trim(),
    latitude: form.latitude as number,
    longitude: form.longitude as number,
    courierNote: form.courierNote.trim(),
    isPrimary: lockPrimary ? true : form.isPrimary,
  };
}
