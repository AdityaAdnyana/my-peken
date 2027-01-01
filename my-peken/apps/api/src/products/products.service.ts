import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { roundCurrency, toNumber } from '../common/utils/decimal.util.js';
import type { Coordinates } from '../common/utils/geo.util.js';
import {
  buildPaginatedResponse,
  resolvePagination,
} from '../common/utils/pagination.util.js';
import { slugify } from '../common/utils/validation.util.js';
import type { Prisma } from '../generated/prisma/client.js';
import { DistanceProvider } from '../integrations/maps/distance.provider.js';
import {
  LocationsService,
  type ResolvedOrigin,
} from '../locations/locations.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type {
  ProductSortOption,
  QueryProductsDto,
} from './dto/query-products.dto.js';
import type {
  QuerySellerProductsDto,
  SellerProductSortOption,
} from './dto/query-seller-products.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';
import {
  mapProductDetail,
  mapProductListItem,
  PRODUCT_DETAIL_INCLUDE,
  PRODUCT_LIST_SELECT,
  type ProductListRow,
  type ProductListRowWithStore,
} from './products.mapper.js';
import {
  isPrismaUniqueConstraintError,
  normalizeImages,
  normalizeOptionalText,
  normalizeTags,
  prepareVariants,
  sumVariantStocks,
  type NormalizedProductTag,
  type PreparedProductVariant,
} from './products-mutation.helper.js';

const SELLER_PRODUCT_DETAIL_INCLUDE = {
  ...PRODUCT_DETAIL_INCLUDE,
  store: {
    select: {
      ...PRODUCT_DETAIL_INCLUDE.store.select,
      ownerId: true,
      isActive: true,
    },
  },
} satisfies Prisma.ProductInclude;

const MAX_AUTO_SLUG_LENGTH = 140;

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locationsService: LocationsService,
    private readonly distanceProvider: DistanceProvider,
  ) {}

  async create(dto: CreateProductDto, userId: string) {
    await this.ensureCategoryExists(dto.categoryId);
    const store = await this.resolveSellerStoreForWrite(userId, dto.storeId);

    const sku = dto.sku.trim();
    if (!sku) {
      throw new BadRequestException('sku wajib diisi.');
    }

    const existingSku = await this.prisma.product.findUnique({
      where: { sku },
      select: { id: true },
    });
    if (existingSku) {
      throw new ConflictException(`Produk dengan SKU "${sku}" sudah ada.`);
    }

    const title = dto.title.trim();
    const slug = await this.resolveCreateSlug(store.id, dto.slug, title, sku);
    const basePrice = roundCurrency(dto.basePrice);
    const normalizedImages = dto.images ? normalizeImages(dto.images) : [];
    const normalizedTags = dto.tags ? normalizeTags(dto.tags) : [];
    const preparedVariants = dto.variants
      ? prepareVariants(dto.variants, basePrice)
      : [];

    if (preparedVariants.length > 0) {
      await this.ensureVariantSkusAvailable(
        preparedVariants.map((variant) => variant.sku),
      );
    }

    const stock =
      preparedVariants.length > 0
        ? sumVariantStocks(preparedVariants)
        : (dto.stock ?? 0);

    try {
      const created = await this.prisma.$transaction(async (tx) => {
        const product = await tx.product.create({
          data: {
            categoryId: dto.categoryId,
            storeId: store.id,
            title,
            slug,
            description: dto.description.trim(),
            sku,
            brand: normalizeOptionalText(dto.brand) ?? null,
            hook: normalizeOptionalText(dto.hook) ?? null,
            basePrice,
            discountPercentage: dto.discountPercentage ?? 0,
            stock,
            minimumOrderQuantity: dto.minimumOrderQuantity ?? 1,
            weightGrams: dto.weightGrams ?? 100,
            widthCm: dto.widthCm ?? null,
            heightCm: dto.heightCm ?? null,
            lengthCm: dto.lengthCm ?? null,
            warrantyInformation:
              normalizeOptionalText(dto.warrantyInformation) ?? null,
            shippingInformation:
              normalizeOptionalText(dto.shippingInformation) ?? null,
            returnPolicy: normalizeOptionalText(dto.returnPolicy) ?? null,
            thumbnailUrl: dto.thumbnailUrl.trim(),
            isActive: dto.isActive ?? true,
          },
          select: { id: true },
        });

        if (normalizedImages.length > 0) {
          await tx.productImage.createMany({
            data: normalizedImages.map((image) => ({
              productId: product.id,
              imageUrl: image.imageUrl,
              altText: image.altText,
              sortOrder: image.sortOrder,
            })),
          });
        }

        if (normalizedTags.length > 0) {
          await this.syncProductTags(tx, product.id, normalizedTags);
        }

        if (preparedVariants.length > 0) {
          await tx.productVariant.createMany({
            data: preparedVariants.map((variant) => ({
              productId: product.id,
              sku: variant.sku,
              name: variant.name,
              description: variant.description,
              priceDelta: variant.priceDelta,
              stock: variant.stock,
              isActive: true,
            })),
          });
        }

        return tx.product.findUniqueOrThrow({
          where: { id: product.id },
          include: PRODUCT_DETAIL_INCLUDE,
        });
      });

      return mapProductDetail(created);
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        throw new ConflictException(
          'SKU produk, slug produk, atau SKU varian sudah digunakan.',
        );
      }
      throw error;
    }
  }

  async findAll(query: QueryProductsDto, userId?: string) {
    this.validateCoordinatePair(query.latitude, query.longitude);

    const { page, limit, skip, take } = resolvePagination(query);
    const sort: ProductSortOption = query.sort ?? 'newest';
    const where = this.buildListWhere(query);

    const shouldResolveOrigin =
      sort === 'nearest' ||
      query.radiusKm !== undefined ||
      (query.latitude !== undefined && query.longitude !== undefined);

    const origin = shouldResolveOrigin
      ? await this.locationsService.resolveOriginCoordinates(
          query.latitude,
          query.longitude,
          userId,
        )
      : null;

    if ((sort === 'nearest' || query.radiusKm !== undefined) && !origin) {
      throw new BadRequestException(
        'Koordinat GPS (latitude & longitude) atau Alamat Utama pengguna diperlukan untuk filter radius atau pengurutan jarak terdekat.',
      );
    }

    if (origin && (sort === 'nearest' || query.radiusKm !== undefined)) {
      return this.findAllWithDistance(
        where,
        origin,
        sort,
        query.radiusKm,
        page,
        limit,
        skip,
        take,
      );
    }

    const [rows, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: this.buildProductOrderBy(sort),
        skip,
        take,
        select: PRODUCT_LIST_SELECT,
      }),
      this.prisma.product.count({ where }),
    ]);

    const distancesByStore = origin
      ? this.calculateStoreDistances(origin, rows)
      : new Map<string, number>();

    return {
      ...buildPaginatedResponse(
        rows.map((row) =>
          mapProductListItem(
            row,
            row.store ? (distancesByStore.get(row.store.id) ?? null) : null,
          ),
        ),
        total,
        page,
        limit,
      ),
      locationMeta: this.formatOriginMeta(origin),
    };
  }

  async findAllForSeller(query: QuerySellerProductsDto, userId: string) {
    if (query.storeId) {
      const store = await this.prisma.store.findUnique({
        where: { id: query.storeId },
        select: { id: true, ownerId: true },
      });

      if (!store) {
        throw new NotFoundException(
          `Toko dengan id ${query.storeId} tidak ditemukan.`,
        );
      }

      if (store.ownerId !== userId) {
        throw new ForbiddenException('Anda tidak memiliki akses ke toko ini.');
      }
    }

    const { page, limit, skip, take } = resolvePagination(query);
    const where = this.buildSellerListWhere(query, userId);
    const orderBy = this.buildSellerProductOrderBy(query.sort ?? 'newest');

    const [rows, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy,
        skip,
        take,
        select: PRODUCT_LIST_SELECT,
      }),
      this.prisma.product.count({ where }),
    ]);

    return buildPaginatedResponse(
      rows.map((row) => mapProductListItem(row, null)),
      total,
      page,
      limit,
    );
  }

  async findOneForSeller(id: string, userId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: SELLER_PRODUCT_DETAIL_INCLUDE,
    });

    if (!product) {
      throw new NotFoundException(`Produk dengan id "${id}" tidak ditemukan.`);
    }

    if (!product.store || product.store.ownerId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke produk ini.');
    }

    return mapProductDetail(product);
  }

  async findOne(idOrSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        isActive: true,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: PRODUCT_DETAIL_INCLUDE,
    });

    if (!product) {
      throw new NotFoundException(`Produk "${idOrSlug}" tidak ditemukan.`);
    }

    return mapProductDetail(product);
  }

  async findByStoreAndSlug(storeSlug: string, productSlug: string) {
    const product = await this.prisma.product.findFirst({
      where: {
        isActive: true,
        slug: productSlug,
        store: { slug: storeSlug, isActive: true },
      },
      include: PRODUCT_DETAIL_INCLUDE,
    });

    if (!product) {
      throw new NotFoundException(
        `Produk "${productSlug}" pada toko "${storeSlug}" tidak ditemukan.`,
      );
    }

    return mapProductDetail(product);
  }

  async update(id: string, dto: UpdateProductDto, userId: string) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        storeId: true,
        slug: true,
        sku: true,
        basePrice: true,
        stock: true,
        store: {
          select: {
            id: true,
            ownerId: true,
            isActive: true,
          },
        },
        variants: {
          select: {
            id: true,
            sku: true,
            priceDelta: true,
            stock: true,
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException(`Produk dengan id "${id}" tidak ditemukan.`);
    }

    if (!existing.store || existing.store.ownerId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke produk ini.');
    }

    if (!existing.store.isActive) {
      throw new ForbiddenException(
        'Toko Anda sedang tidak aktif dan tidak dapat mengelola produk.',
      );
    }

    if (dto.categoryId !== undefined) {
      await this.ensureCategoryExists(dto.categoryId);
    }

    let targetStoreId = existing.storeId;
    if (dto.storeId !== undefined && dto.storeId !== existing.storeId) {
      const targetStore = await this.resolveSellerStoreForWrite(
        userId,
        dto.storeId,
      );
      targetStoreId = targetStore.id;
    }

    let normalizedSku: string | undefined;
    if (dto.sku !== undefined) {
      normalizedSku = dto.sku.trim();
      if (!normalizedSku) {
        throw new BadRequestException('sku tidak boleh kosong.');
      }

      if (normalizedSku !== existing.sku) {
        const duplicateSku = await this.prisma.product.findFirst({
          where: { sku: normalizedSku, id: { not: id } },
          select: { id: true },
        });
        if (duplicateSku) {
          throw new ConflictException(
            `Produk dengan SKU "${normalizedSku}" sudah ada.`,
          );
        }
      }
    }

    const targetSlug =
      dto.slug !== undefined ? dto.slug.trim().toLowerCase() : existing.slug;
    if (dto.slug !== undefined || targetStoreId !== existing.storeId) {
      const duplicateSlug = await this.prisma.product.findFirst({
        where: {
          storeId: targetStoreId,
          slug: targetSlug,
          id: { not: id },
        },
        select: { id: true },
      });
      if (duplicateSlug) {
        throw new ConflictException(
          `Produk dengan slug "${targetSlug}" sudah ada.`,
        );
      }
    }

    const effectiveBasePrice =
      dto.basePrice !== undefined
        ? roundCurrency(dto.basePrice)
        : toNumber(existing.basePrice);

    let preparedVariants: PreparedProductVariant[] | undefined;
    if (dto.variants !== undefined) {
      preparedVariants = prepareVariants(dto.variants, effectiveBasePrice);
      const existingVariantIds = new Set(
        existing.variants.map((variant) => variant.id),
      );
      for (const variant of preparedVariants) {
        if (variant.id && !existingVariantIds.has(variant.id)) {
          throw new BadRequestException(
            `Varian dengan id "${variant.id}" tidak ditemukan pada produk ini.`,
          );
        }
      }

      if (preparedVariants.length > 0) {
        await this.ensureVariantSkusAvailable(
          preparedVariants.map((variant) => variant.sku),
          id,
        );
      }
    } else if (dto.basePrice !== undefined && existing.variants.length > 0) {
      for (const variant of existing.variants) {
        const variantPrice = roundCurrency(
          effectiveBasePrice + toNumber(variant.priceDelta),
        );
        if (variantPrice < 0) {
          throw new BadRequestException(
            `basePrice baru menyebabkan harga varian SKU "${variant.sku}" menjadi negatif.`,
          );
        }
      }
    }

    const normalizedImages =
      dto.images !== undefined ? normalizeImages(dto.images) : undefined;
    const normalizedTags =
      dto.tags !== undefined ? normalizeTags(dto.tags) : undefined;

    let stockToWrite: number | undefined;
    if (preparedVariants !== undefined) {
      stockToWrite =
        preparedVariants.length > 0
          ? sumVariantStocks(preparedVariants)
          : (dto.stock ?? existing.stock);
    } else if (existing.variants.length === 0 && dto.stock !== undefined) {
      stockToWrite = dto.stock;
    }

    const data: Prisma.ProductUncheckedUpdateInput = {};
    if (dto.categoryId !== undefined) data.categoryId = dto.categoryId;
    if (dto.storeId !== undefined && targetStoreId !== existing.storeId) {
      data.storeId = targetStoreId;
    }
    if (dto.title !== undefined) data.title = dto.title.trim();
    if (dto.slug !== undefined) data.slug = targetSlug;
    if (dto.description !== undefined)
      data.description = dto.description.trim();
    if (normalizedSku !== undefined) data.sku = normalizedSku;
    if (dto.brand !== undefined) data.brand = normalizeOptionalText(dto.brand);
    if (dto.hook !== undefined) data.hook = normalizeOptionalText(dto.hook);
    if (dto.basePrice !== undefined) data.basePrice = effectiveBasePrice;
    if (dto.discountPercentage !== undefined) {
      data.discountPercentage = dto.discountPercentage;
    }
    if (stockToWrite !== undefined) data.stock = stockToWrite;
    if (dto.minimumOrderQuantity !== undefined) {
      data.minimumOrderQuantity = dto.minimumOrderQuantity;
    }
    if (dto.weightGrams !== undefined) data.weightGrams = dto.weightGrams;
    if (dto.widthCm !== undefined) data.widthCm = dto.widthCm;
    if (dto.heightCm !== undefined) data.heightCm = dto.heightCm;
    if (dto.lengthCm !== undefined) data.lengthCm = dto.lengthCm;
    if (dto.warrantyInformation !== undefined) {
      data.warrantyInformation = normalizeOptionalText(dto.warrantyInformation);
    }
    if (dto.shippingInformation !== undefined) {
      data.shippingInformation = normalizeOptionalText(dto.shippingInformation);
    }
    if (dto.returnPolicy !== undefined) {
      data.returnPolicy = normalizeOptionalText(dto.returnPolicy);
    }
    if (dto.thumbnailUrl !== undefined) {
      data.thumbnailUrl = dto.thumbnailUrl.trim();
    }
    if (dto.isActive !== undefined) data.isActive = dto.isActive;

    try {
      const updated = await this.prisma.$transaction(async (tx) => {
        if (Object.keys(data).length > 0) {
          await tx.product.update({
            where: { id },
            data,
          });
        }

        if (normalizedImages !== undefined) {
          await tx.productImage.deleteMany({ where: { productId: id } });
          if (normalizedImages.length > 0) {
            await tx.productImage.createMany({
              data: normalizedImages.map((image) => ({
                productId: id,
                imageUrl: image.imageUrl,
                altText: image.altText,
                sortOrder: image.sortOrder,
              })),
            });
          }
        }

        if (normalizedTags !== undefined) {
          await tx.productTag.deleteMany({ where: { productId: id } });
          if (normalizedTags.length > 0) {
            await this.syncProductTags(tx, id, normalizedTags);
          }
        }

        if (preparedVariants !== undefined) {
          await this.syncProductVariants(
            tx,
            id,
            existing.variants,
            preparedVariants,
          );
        }

        return tx.product.findUniqueOrThrow({
          where: { id },
          include: PRODUCT_DETAIL_INCLUDE,
        });
      });

      return mapProductDetail(updated);
    } catch (error) {
      if (isPrismaUniqueConstraintError(error)) {
        throw new ConflictException(
          'SKU produk, slug produk, atau SKU varian sudah digunakan.',
        );
      }
      throw error;
    }
  }

  async remove(id: string, userId: string) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        title: true,
        store: {
          select: {
            id: true,
            ownerId: true,
            isActive: true,
          },
        },
      },
    });

    if (!existing) {
      throw new NotFoundException(`Produk dengan id "${id}" tidak ditemukan.`);
    }

    if (!existing.store || existing.store.ownerId !== userId) {
      throw new ForbiddenException('Anda tidak memiliki akses ke produk ini.');
    }

    if (!existing.store.isActive) {
      throw new ForbiddenException(
        'Toko Anda sedang tidak aktif dan tidak dapat mengelola produk.',
      );
    }

    await this.prisma.product.delete({ where: { id } });

    return {
      id: existing.id,
      deleted: true,
      message: `Produk "${existing.title}" berhasil dihapus.`,
    };
  }

  private async ensureCategoryExists(categoryId: string): Promise<void> {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new NotFoundException(
        `Kategori dengan id ${categoryId} tidak ditemukan.`,
      );
    }
  }

  private async resolveSellerStoreForWrite(
    userId: string,
    storeId?: string,
  ): Promise<{ id: string }> {
    if (storeId) {
      const store = await this.prisma.store.findUnique({
        where: { id: storeId },
        select: { id: true, ownerId: true, isActive: true },
      });

      if (!store) {
        throw new NotFoundException(
          `Toko dengan id ${storeId} tidak ditemukan.`,
        );
      }

      if (store.ownerId !== userId) {
        throw new ForbiddenException('Anda tidak memiliki akses ke toko ini.');
      }

      if (!store.isActive) {
        throw new ForbiddenException(
          'Toko Anda sedang tidak aktif dan tidak dapat mengelola produk.',
        );
      }

      return { id: store.id };
    }

    const stores = await this.prisma.store.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: 'asc' },
      select: { id: true, isActive: true },
    });

    if (stores.length === 0) {
      throw new ForbiddenException(
        'Anda belum memiliki toko aktif untuk membuat produk.',
      );
    }

    const activeStore = stores.find((store) => store.isActive);
    if (!activeStore) {
      throw new ForbiddenException(
        'Toko Anda sedang tidak aktif dan tidak dapat mengelola produk.',
      );
    }

    return { id: activeStore.id };
  }

  private async resolveCreateSlug(
    storeId: string,
    providedSlug: string | undefined,
    title: string,
    sku: string,
  ): Promise<string> {
    if (providedSlug !== undefined) {
      const slug = providedSlug.trim().toLowerCase();
      const existingSlug = await this.prisma.product.findFirst({
        where: { storeId, slug },
        select: { id: true },
      });
      if (existingSlug) {
        throw new ConflictException(`Produk dengan slug "${slug}" sudah ada.`);
      }
      return slug;
    }

    const rawBase = slugify(title) || slugify(sku) || 'produk';
    const baseSlug =
      rawBase.slice(0, MAX_AUTO_SLUG_LENGTH).replace(/-+$/g, '') || 'produk';

    let suffix = 1;
    while (true) {
      const candidate = suffix === 1 ? baseSlug : `${baseSlug}-${suffix}`;
      const existingSlug = await this.prisma.product.findFirst({
        where: { storeId, slug: candidate },
        select: { id: true },
      });
      if (!existingSlug) {
        return candidate;
      }
      suffix += 1;
    }
  }

  private async ensureVariantSkusAvailable(
    skus: ReadonlyArray<string>,
    excludeProductId?: string,
  ): Promise<void> {
    const conflict = await this.prisma.productVariant.findFirst({
      where: {
        sku: { in: [...skus] },
        ...(excludeProductId ? { productId: { not: excludeProductId } } : {}),
      },
      select: { sku: true },
    });

    if (conflict) {
      throw new ConflictException(
        `Varian dengan SKU "${conflict.sku}" sudah digunakan.`,
      );
    }
  }

  private async syncProductTags(
    tx: Prisma.TransactionClient,
    productId: string,
    tags: ReadonlyArray<NormalizedProductTag>,
  ): Promise<void> {
    const tagIds: string[] = [];

    for (const tag of tags) {
      const existingTag = await tx.tag.findFirst({
        where: {
          OR: [
            { slug: tag.slug },
            { name: { equals: tag.name, mode: 'insensitive' } },
          ],
        },
        select: { id: true },
      });

      if (existingTag) {
        tagIds.push(existingTag.id);
        continue;
      }

      const createdTag = await tx.tag.create({
        data: { name: tag.name, slug: tag.slug },
        select: { id: true },
      });
      tagIds.push(createdTag.id);
    }

    await tx.productTag.createMany({
      data: tagIds.map((tagId) => ({ productId, tagId })),
      skipDuplicates: true,
    });
  }

  private async syncProductVariants(
    tx: Prisma.TransactionClient,
    productId: string,
    existingVariants: ReadonlyArray<{ id: string; sku: string }>,
    preparedVariants: ReadonlyArray<PreparedProductVariant>,
  ): Promise<void> {
    const keptVariants = preparedVariants.filter(
      (variant): variant is PreparedProductVariant & { id: string } =>
        Boolean(variant.id),
    );
    const newVariants = preparedVariants.filter((variant) => !variant.id);
    const keptIds = keptVariants.map((variant) => variant.id);

    await tx.productVariant.deleteMany({
      where: {
        productId,
        ...(keptIds.length > 0 ? { id: { notIn: keptIds } } : {}),
      },
    });

    const existingSkuById = new Map(
      existingVariants.map((variant) => [variant.id, variant.sku]),
    );
    const currentKeptSkus = new Set(
      keptVariants
        .map((variant) => existingSkuById.get(variant.id))
        .filter((sku): sku is string => Boolean(sku)),
    );

    const hasSkuSwap = keptVariants.some(
      (variant) =>
        variant.sku !== existingSkuById.get(variant.id) &&
        currentKeptSkus.has(variant.sku),
    );

    if (hasSkuSwap) {
      for (const variant of keptVariants) {
        if (variant.sku !== existingSkuById.get(variant.id)) {
          await tx.productVariant.update({
            where: { id: variant.id },
            data: { sku: `__tmp_${variant.id}` },
          });
        }
      }
    }

    for (const variant of keptVariants) {
      await tx.productVariant.update({
        where: { id: variant.id },
        data: {
          sku: variant.sku,
          name: variant.name,
          description: variant.description,
          priceDelta: variant.priceDelta,
          stock: variant.stock,
          isActive: true,
        },
      });
    }

    if (newVariants.length > 0) {
      await tx.productVariant.createMany({
        data: newVariants.map((variant) => ({
          productId,
          sku: variant.sku,
          name: variant.name,
          description: variant.description,
          priceDelta: variant.priceDelta,
          stock: variant.stock,
          isActive: true,
        })),
      });
    }
  }

  private async findAllWithDistance(
    where: Prisma.ProductWhereInput,
    origin: ResolvedOrigin,
    sort: ProductSortOption,
    radiusKm: number | undefined,
    page: number,
    limit: number,
    skip: number,
    take: number,
  ) {
    const candidates = await this.prisma.product.findMany({
      where: { ...where, storeId: { not: null } },
      orderBy:
        sort === 'nearest'
          ? { createdAt: 'desc' }
          : this.buildProductOrderBy(sort),
      select: PRODUCT_LIST_SELECT,
    });

    const storeCandidates = candidates.filter(
      (candidate): candidate is ProductListRowWithStore =>
        candidate.store !== null,
    );
    const distancesByStore = this.calculateStoreDistances(
      origin,
      storeCandidates,
    );

    const getRequiredDistance = (storeId: string): number => {
      const distance = distancesByStore.get(storeId);
      if (distance === undefined) {
        throw new InternalServerErrorException('Jarak toko gagal dihitung.');
      }
      return distance;
    };

    const filtered = storeCandidates.filter((candidate) => {
      const distance = getRequiredDistance(candidate.store.id);
      return radiusKm === undefined || distance <= radiusKm;
    });

    const processed =
      sort === 'nearest'
        ? [...filtered].sort((a, b) => {
            const distA = getRequiredDistance(a.store.id);
            const distB = getRequiredDistance(b.store.id);
            if (distA !== distB) {
              return distA - distB;
            }
            return b.createdAt.getTime() - a.createdAt.getTime();
          })
        : filtered;

    const pagedRows = processed.slice(skip, skip + take);

    return {
      ...buildPaginatedResponse(
        pagedRows.map((row) =>
          mapProductListItem(row, distancesByStore.get(row.store.id) ?? null),
        ),
        processed.length,
        page,
        limit,
      ),
      locationMeta: this.formatOriginMeta(origin),
    };
  }

  private calculateStoreDistances(
    origin: ResolvedOrigin,
    rows: ProductListRow[],
  ): Map<string, number> {
    const uniqueStores = new Map<
      string,
      { id: string; coordinates: Coordinates }
    >();
    for (const row of rows) {
      if (!row.store) {
        continue;
      }
      if (!uniqueStores.has(row.store.id)) {
        uniqueStores.set(row.store.id, {
          id: row.store.id,
          coordinates: {
            latitude: toNumber(row.store.latitude),
            longitude: toNumber(row.store.longitude),
          },
        });
      }
    }

    return this.distanceProvider.calculateDistancesKm(
      { latitude: origin.latitude, longitude: origin.longitude },
      Array.from(uniqueStores.values()),
    );
  }

  private buildListWhere(query: QueryProductsDto): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = { isActive: true };
    const keyword = query.keyword?.trim();

    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
        { brand: { contains: keyword, mode: 'insensitive' } },
        { sku: { contains: keyword, mode: 'insensitive' } },
        { store: { name: { contains: keyword, mode: 'insensitive' } } },
        {
          tags: {
            some: {
              tag: { name: { contains: keyword, mode: 'insensitive' } },
            },
          },
        },
      ];
    }

    const category = query.category?.trim();
    if (category && category.toLowerCase() !== 'all') {
      where.category = {
        OR: [{ slug: category }, { id: category }],
      };
    }

    return where;
  }

  private buildSellerListWhere(
    query: QuerySellerProductsDto,
    userId: string,
  ): Prisma.ProductWhereInput {
    const where: Prisma.ProductWhereInput = query.storeId
      ? { storeId: query.storeId }
      : { store: { ownerId: userId } };

    if (query.status === 'active') {
      where.isActive = true;
    } else if (query.status === 'hidden') {
      where.isActive = false;
    }

    const keyword = query.keyword?.trim();
    if (keyword) {
      where.OR = [
        { title: { contains: keyword, mode: 'insensitive' } },
        { description: { contains: keyword, mode: 'insensitive' } },
        { brand: { contains: keyword, mode: 'insensitive' } },
        { sku: { contains: keyword, mode: 'insensitive' } },
        {
          tags: {
            some: {
              tag: { name: { contains: keyword, mode: 'insensitive' } },
            },
          },
        },
      ];
    }

    const category = query.category?.trim();
    if (category && category.toLowerCase() !== 'all') {
      where.category = {
        OR: [{ slug: category }, { id: category }],
      };
    }

    return where;
  }

  private buildProductOrderBy(
    sort: ProductSortOption,
  ): Prisma.ProductOrderByWithRelationInput[] {
    switch (sort) {
      case 'oldest':
        return [{ createdAt: 'asc' }];
      case 'price_asc':
        return [{ basePrice: 'asc' }, { createdAt: 'desc' }];
      case 'price_desc':
        return [{ basePrice: 'desc' }, { createdAt: 'desc' }];
      case 'newest':
      default:
        return [{ createdAt: 'desc' }];
    }
  }

  private buildSellerProductOrderBy(
    sort: SellerProductSortOption,
  ): Prisma.ProductOrderByWithRelationInput[] {
    switch (sort) {
      case 'oldest':
        return [{ createdAt: 'asc' }];
      case 'price_asc':
        return [{ basePrice: 'asc' }, { createdAt: 'desc' }];
      case 'price_desc':
        return [{ basePrice: 'desc' }, { createdAt: 'desc' }];
      case 'stock_asc':
        return [{ stock: 'asc' }, { createdAt: 'desc' }];
      case 'stock_desc':
        return [{ stock: 'desc' }, { createdAt: 'desc' }];
      case 'newest':
      default:
        return [{ createdAt: 'desc' }];
    }
  }

  private validateCoordinatePair(latitude?: number, longitude?: number): void {
    if ((latitude === undefined) !== (longitude === undefined)) {
      throw new BadRequestException(
        'Parameter latitude dan longitude harus dikirim bersamaan.',
      );
    }
  }

  private formatOriginMeta(origin: ResolvedOrigin | null) {
    if (!origin) {
      return null;
    }
    return {
      source: origin.source,
      latitude: origin.latitude,
      longitude: origin.longitude,
      addressId: origin.addressId ?? null,
    };
  }
}

export type {
  ProductDetailResponse,
  ProductListItemResponse,
} from './products.mapper.js';
