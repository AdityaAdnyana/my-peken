import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import {
  buildPaginatedResponse,
  resolvePagination,
  type ResolvedPagination,
} from '../common/utils/pagination.util.js';
import type { Prisma } from '../generated/prisma/client.js';
import {
  formatLocationMeta,
  LocationsService,
  type ResolvedOrigin,
} from '../locations/locations.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  ProductSortOption,
  QueryProductsDto,
} from './dto/query-products.dto.js';
import {
  mapProductListItem,
  PRODUCT_LIST_SELECT,
  type ProductListRow,
  type ProductListRowWithStore,
} from './products.mapper.js';

interface DistanceSearchParams {
  where: Prisma.ProductWhereInput;
  origin: ResolvedOrigin;
  sort: ProductSortOption;
  radiusKm?: number;
  pagination: ResolvedPagination;
}

@Injectable()
export class ProductsSearchService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly locationsService: LocationsService,
  ) {}

  async search(query: QueryProductsDto, userId?: string) {
    const pagination = resolvePagination(query);
    const sort: ProductSortOption = query.sort ?? 'newest';
    const where = this.buildListWhere(query);

    const requiresOrigin = sort === 'nearest' || query.radiusKm !== undefined;
    const hasCoordinateInput =
      query.latitude !== undefined || query.longitude !== undefined;

    const origin =
      requiresOrigin || hasCoordinateInput
        ? await this.locationsService.resolveOriginCoordinates(
            query.latitude,
            query.longitude,
            userId,
          )
        : null;

    if (requiresOrigin && !origin) {
      throw new BadRequestException(
        'Koordinat GPS (latitude & longitude) atau Alamat Utama pengguna diperlukan untuk filter radius atau pengurutan jarak terdekat.',
      );
    }

    if (origin && requiresOrigin) {
      return this.searchByDistance({
        where,
        origin,
        sort,
        radiusKm: query.radiusKm,
        pagination,
      });
    }

    const [rows, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: this.buildProductOrderBy(sort),
        skip: pagination.skip,
        take: pagination.take,
        select: PRODUCT_LIST_SELECT,
      }),
      this.prisma.product.count({ where }),
    ]);

    const distancesByStore = origin
      ? this.calculateStoreDistances(origin, rows)
      : new Map<string, number>();

    return this.buildSearchResponse(
      rows,
      distancesByStore,
      total,
      pagination,
      origin,
    );
  }

  private async searchByDistance({
    where,
    origin,
    sort,
    radiusKm,
    pagination,
  }: DistanceSearchParams) {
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

    const candidatesWithDistance = storeCandidates.map((row) => {
      const distanceKm = distancesByStore.get(row.store.id);
      if (distanceKm === undefined) {
        throw new InternalServerErrorException('Jarak toko gagal dihitung.');
      }
      return { row, distanceKm };
    });

    const filtered =
      radiusKm === undefined
        ? candidatesWithDistance
        : candidatesWithDistance.filter((item) => item.distanceKm <= radiusKm);

    const ordered =
      sort === 'nearest'
        ? [...filtered].sort((a, b) => {
            if (a.distanceKm !== b.distanceKm) {
              return a.distanceKm - b.distanceKm;
            }
            return b.row.createdAt.getTime() - a.row.createdAt.getTime();
          })
        : filtered;

    const pagedRows = ordered
      .slice(pagination.skip, pagination.skip + pagination.take)
      .map((item) => item.row);

    return this.buildSearchResponse(
      pagedRows,
      distancesByStore,
      ordered.length,
      pagination,
      origin,
    );
  }

  private calculateStoreDistances(
    origin: ResolvedOrigin,
    rows: readonly ProductListRow[],
  ): Map<string, number> {
    const stores = rows
      .filter((row): row is ProductListRowWithStore => row.store !== null)
      .map((row) => ({
        id: row.store.id,
        latitude: row.store.latitude,
        longitude: row.store.longitude,
      }));

    return this.locationsService.calculateDistancesKm(origin, stores);
  }

  private buildSearchResponse(
    rows: readonly ProductListRow[],
    distancesByStore: ReadonlyMap<string, number>,
    total: number,
    pagination: ResolvedPagination,
    origin: ResolvedOrigin | null,
  ) {
    return {
      ...buildPaginatedResponse(
        rows.map((row) =>
          mapProductListItem(
            row,
            row.store ? (distancesByStore.get(row.store.id) ?? null) : null,
          ),
        ),
        total,
        pagination.page,
        pagination.limit,
      ),
      locationMeta: formatLocationMeta(origin),
    };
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
}
