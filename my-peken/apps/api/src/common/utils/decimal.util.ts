export type NumericLike =
  | number
  | string
  | { toNumber(): number }
  | { toFixed(fractionDigits?: number): string }
  | null
  | undefined;

export function toNumber(value: NumericLike): number {
  if (value === null || value === undefined) {
    return 0;
  }
  if (typeof value === 'number') {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  if ('toNumber' in value && typeof value.toNumber === 'function') {
    return value.toNumber();
  }
  if ('toFixed' in value && typeof value.toFixed === 'function') {
    const parsed = Number(value.toFixed());
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

export function roundTwoDecimals(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export const roundCurrency = roundTwoDecimals;
export const roundDistance = roundTwoDecimals;
