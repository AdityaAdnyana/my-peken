export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_PATTERN_MESSAGE =
  'Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.';

export function toNumberOrUndefined({ value }: { value: unknown }): unknown {
  if (value === '' || value === null || value === undefined) {
    return undefined;
  }
  return Number(value);
}
