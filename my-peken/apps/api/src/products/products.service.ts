import {
  BadRequestException,
  ConflictException,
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
import {
  mapProductDetail,
  mapProductListItem,
  PRODUCT_DETAIL_INCLUDE,
  PRODUCT_LIST_SELECT,
  type ProductListRow,
  type ProductListRowWithStore,
} from './products.mapper.js';

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locationsService: LocationsService,
    private readonly distanceProvider: DistanceProvider,
  ) {}

  async create(dto: CreateProductDto) {
    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
      select: { id: true },
    });

    if (!category) {
      throw new NotFoundException(
        `Kategori dengan id ${dto.categoryId} tidak ditemukan.`,
      );
    }

    const storeId = dto.storeId ?? null;
    if (storeId) {
      const store = await this.prisma.store.findUnique({
        where: { id: storeId },
        select: { id: true },
      });

      if (!store) {
        throw new NotFoundException(
          `Toko dengan id ${storeId} tidak ditemukan.`,
        );
      }
    }

    const sku = dto.sku.trim();
    const slug = dto.slug.trim().toLowerCase();

    const [existingSku, existingSlug] = await Promise.all([
      this.prisma.product.findUnique({
        where: { sku },
        select: { id: true },
      }),
      this.prisma.product.findFirst({
        where: { storeId, slug },
        select: { id: true },
      }),
    ]);

    if (existingSku) {
      throw new ConflictException(`Produk dengan SKU "${sku}" sudah ada.`);
    }

    if (existingSlug) {
      throw new ConflictException(`Produk dengan slug "${slug}" sudah ada.`);
    }

    const created = await this.prisma.product.create({
      data: {
        categoryId: dto.categoryId,
        storeId,
        title: dto.title.trim(),
        slug,
        description: dto.description.trim(),
        sku,
        brand: dto.brand?.trim() ?? null,
        hook: dto.hook?.trim() ?? null,
        basePrice: roundCurrency(dto.basePrice),
        discountPercentage: dto.discountPercentage ?? 0,
        stock: dto.stock ?? 0,
        thumbnailUrl: dto.thumbnailUrl.trim(),
      },
      select: PRODUCT_LIST_SELECT,
    });

    return mapProductListItem(created, null);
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
