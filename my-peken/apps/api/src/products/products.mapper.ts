import { toNumber } from '../common/utils/decimal.util.js';
import type { Prisma } from '../generated/prisma/client.js';
import { calculateEffectivePrice } from './products-pricing.helper.js';

export const PRODUCT_DETAIL_INCLUDE = {
  category: {
    select: { id: true, name: true, slug: true, icon: true },
  },
  store: {
    select: {
      id: true,
      name: true,
      slug: true,
      badge: true,
      description: true,
      processTimeEstimate: true,
      originAddress: true,
      city: true,
      province: true,
      latitude: true,
      longitude: true,
    },
  },
  images: {
    orderBy: { sortOrder: 'asc' as const },
    select: { id: true, imageUrl: true, altText: true, sortOrder: true },
  },
  tags: {
    select: {
      tag: {
        select: { id: true, name: true, slug: true },
      },
    },
  },
  variants: {
    where: { isActive: true },
    orderBy: { createdAt: 'asc' as const },
    select: {
      id: true,
      sku: true,
      name: true,
      description: true,
      priceDelta: true,
      stock: true,
    },
  },
} satisfies Prisma.ProductInclude;

export const PRODUCT_LIST_SELECT = {
  id: true,
  title: true,
  slug: true,
  description: true,
  hook: true,
  brand: true,
  sku: true,
  basePrice: true,
  discountPercentage: true,
  stock: true,
  soldCount: true,
  thumbnailUrl: true,
  isActive: true,
  createdAt: true,
  category: {
    select: { id: true, name: true, slug: true },
  },
  store: {
    select: {
      id: true,
      name: true,
      slug: true,
      city: true,
      province: true,
      latitude: true,
      longitude: true,
    },
  },
  variants: {
    where: { isActive: true },
    select: { id: true, stock: true, priceDelta: true },
  },
} satisfies Prisma.ProductSelect;

export type ProductListRow = Prisma.ProductGetPayload<{
  select: typeof PRODUCT_LIST_SELECT;
}>;

export type ProductDetailRow = Prisma.ProductGetPayload<{
  include: typeof PRODUCT_DETAIL_INCLUDE;
}>;

export type ProductListRowWithStore = ProductListRow & {
  store: NonNullable<ProductListRow['store']>;
};

export function calculateTotalStock(
  productStock: number,
  variants: ReadonlyArray<{ stock: number }>,
): number {
  return variants.length > 0
    ? variants.reduce((sum, variant) => sum + variant.stock, 0)
    : productStock;
}

export function mapProductListItem(
  product: ProductListRow,
  distanceKm: number | null,
) {
  const pricing = calculateEffectivePrice(
    product.basePrice,
    0,
    product.discountPercentage,
  );

  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    description: product.description,
    hook: product.hook,
    brand: product.brand,
    sku: product.sku,
    basePrice: toNumber(product.basePrice),
    discountPercentage: pricing.discountPercentage,
    effectivePrice: pricing.effectivePrice,
    stock: calculateTotalStock(product.stock, product.variants),
    soldCount: product.soldCount,
    thumbnailUrl: product.thumbnailUrl,
    isActive: product.isActive,
    distanceKm,
    category: product.category,
    store: product.store
      ? {
          id: product.store.id,
          name: product.store.name,
          slug: product.store.slug,
          city: product.store.city,
          province: product.store.province,
        }
      : null,
    createdAt: product.createdAt,
  };
}

export function mapProductDetail(product: ProductDetailRow) {
  const basePricing = calculateEffectivePrice(
    product.basePrice,
    0,
    product.discountPercentage,
  );

  const variants = product.variants.map((variant) => {
    const variantPricing = calculateEffectivePrice(
      product.basePrice,
      variant.priceDelta,
      product.discountPercentage,
    );
    return {
      id: variant.id,
      sku: variant.sku,
      name: variant.name,
      description: variant.description,
      priceDelta: toNumber(variant.priceDelta),
      originalPrice: variantPricing.originalPrice,
      discountPercentage: variantPricing.discountPercentage,
      effectivePrice: variantPricing.effectivePrice,
      stock: variant.stock,
    };
  });

  return {
    id: product.id,
    title: product.title,
    slug: product.slug,
    description: product.description,
    brand: product.brand,
    sku: product.sku,
    hook: product.hook,
    basePrice: toNumber(product.basePrice),
    discountPercentage: basePricing.discountPercentage,
    effectivePrice: basePricing.effectivePrice,
    stock: calculateTotalStock(product.stock, variants),
    minimumOrderQuantity: product.minimumOrderQuantity,
    weightGrams: product.weightGrams,
    dimensions: {
      widthCm: product.widthCm ? toNumber(product.widthCm) : null,
      heightCm: product.heightCm ? toNumber(product.heightCm) : null,
      lengthCm: product.lengthCm ? toNumber(product.lengthCm) : null,
    },
    warrantyInformation: product.warrantyInformation,
    shippingInformation: product.shippingInformation,
    returnPolicy: product.returnPolicy,
    thumbnailUrl: product.thumbnailUrl,
    isActive: product.isActive,
    soldCount: product.soldCount,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
    category: product.category,
    store: product.store
      ? {
          id: product.store.id,
          name: product.store.name,
          slug: product.store.slug,
          badge: product.store.badge,
          description: product.store.description,
          processTimeEstimate: product.store.processTimeEstimate,
          originAddress: product.store.originAddress,
          city: product.store.city,
          province: product.store.province,
          latitude: toNumber(product.store.latitude),
          longitude: toNumber(product.store.longitude),
        }
      : null,
    images: product.images,
    tags: product.tags.map((item) => item.tag),
    variants,
  };
}

export type ProductListItemResponse = ReturnType<typeof mapProductListItem>;
export type ProductDetailResponse = ReturnType<typeof mapProductDetail>;
