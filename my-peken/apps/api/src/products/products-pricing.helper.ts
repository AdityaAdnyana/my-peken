import {
  roundCurrency,
  toNumber,
  type NumericLike,
} from '../common/utils/decimal.util.js';

export interface EffectivePriceResult {
  originalPrice: number;
  effectivePrice: number;
  discountPercentage: number;
}

export function calculateEffectivePrice(
  basePrice: NumericLike,
  priceDelta: NumericLike = 0,
  discountPercentage: NumericLike = 0,
): EffectivePriceResult {
  const normalizedDiscount = Math.min(
    100,
    Math.max(0, toNumber(discountPercentage)),
  );
  const originalPrice = roundCurrency(
    Math.max(0, toNumber(basePrice) + toNumber(priceDelta)),
  );
  const effectivePrice = roundCurrency(
    originalPrice * (1 - normalizedDiscount / 100),
  );

  return {
    originalPrice,
    effectivePrice,
    discountPercentage: normalizedDiscount,
  };
}
