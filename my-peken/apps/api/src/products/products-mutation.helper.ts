import { BadRequestException } from '@nestjs/common';
import { roundCurrency } from '../common/utils/decimal.util.js';
import { slugify } from '../common/utils/validation.util.js';
import type {
  ProductImageInputDto,
  ProductVariantInputDto,
} from './dto/create-product.dto.js';

export interface NormalizedProductImage {
  imageUrl: string;
  altText: string | null;
  sortOrder: number;
}

export interface NormalizedProductTag {
  name: string;
  slug: string;
}

export interface PreparedProductVariant {
  id?: string;
  sku: string;
  name: string;
  description: string | null;
  priceDelta: number;
  stock: number;
}

export function normalizeOptionalText(
  value?: string,
): string | null | undefined {
  if (value === undefined) {
    return undefined;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function normalizeImages(
  images: ReadonlyArray<ProductImageInputDto>,
): NormalizedProductImage[] {
  return images.map((item, index) => {
    const imageUrl = item.imageUrl.trim();
    if (!imageUrl) {
      throw new BadRequestException(
        `imageUrl pada gambar ke-${index + 1} tidak boleh kosong.`,
      );
    }

    const altText = item.altText?.trim();
    return {
      imageUrl,
      altText: altText && altText.length > 0 ? altText : null,
      sortOrder: item.sortOrder ?? index,
    };
  });
}

export function normalizeTags(
  tags: ReadonlyArray<string>,
): NormalizedProductTag[] {
  const uniqueTags = new Map<string, NormalizedProductTag>();

  for (const rawTag of tags) {
    const name = rawTag.trim();
    const slug = slugify(name);
    if (!name || !slug || uniqueTags.has(slug)) {
      continue;
    }
    uniqueTags.set(slug, { name, slug });
  }

  return Array.from(uniqueTags.values());
}

export function prepareVariants(
  variants: ReadonlyArray<ProductVariantInputDto & { id?: string }>,
  effectiveBasePrice: number,
): PreparedProductVariant[] {
  const seenSkus = new Set<string>();
  const seenIds = new Set<string>();

  return variants.map((variant, index) => {
    const sku = variant.sku.trim();
    const name = variant.name.trim();

    if (!sku) {
      throw new BadRequestException(
        `sku pada varian ke-${index + 1} tidak boleh kosong.`,
      );
    }

    if (!name) {
      throw new BadRequestException(
        `name pada varian ke-${index + 1} tidak boleh kosong.`,
      );
    }

    if (seenSkus.has(sku)) {
      throw new BadRequestException(
        `SKU varian "${sku}" terduplikasi dalam payload.`,
      );
    }
    seenSkus.add(sku);

    if (variant.id) {
      if (seenIds.has(variant.id)) {
        throw new BadRequestException(
          `ID varian "${variant.id}" terduplikasi dalam payload.`,
        );
      }
      seenIds.add(variant.id);
    }

    const priceDelta = roundCurrency(variant.priceDelta ?? 0);
    const effectiveVariantPrice = roundCurrency(
      effectiveBasePrice + priceDelta,
    );
    if (effectiveVariantPrice < 0) {
      throw new BadRequestException(
        `Harga akhir varian "${name}" tidak boleh negatif.`,
      );
    }

    const description = variant.description?.trim();
    return {
      id: variant.id,
      sku,
      name,
      description: description && description.length > 0 ? description : null,
      priceDelta,
      stock: variant.stock ?? 0,
    };
  });
}

export function sumVariantStocks(
  variants: ReadonlyArray<{ stock: number }>,
): number {
  return variants.reduce((sum, variant) => sum + variant.stock, 0);
}

export function isPrismaUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'P2002'
  );
}
