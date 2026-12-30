import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { roundCurrency } from '../common/utils/decimal.util.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import {
  mapProductDetail,
  mapProductListItem,
  PRODUCT_DETAIL_INCLUDE,
  PRODUCT_LIST_SELECT,
} from './products.mapper.js';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateProductDto) {
    const storeId = dto.storeId ?? null;
    const sku = dto.sku.trim();
    const slug = dto.slug.trim().toLowerCase();

    await this.assertReferencesExist(dto.categoryId, storeId);
    await this.assertUniqueIdentifiers(storeId, sku, slug);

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

  async findOne(idOrSlug: string) {
    return this.findActiveDetail(
      {
        isActive: true,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      `Produk "${idOrSlug}" tidak ditemukan.`,
    );
  }

  async findByStoreAndSlug(storeSlug: string, productSlug: string) {
    return this.findActiveDetail(
      {
        isActive: true,
        slug: productSlug,
        store: { slug: storeSlug, isActive: true },
      },
      `Produk "${productSlug}" pada toko "${storeSlug}" tidak ditemukan.`,
    );
  }

  private async assertReferencesExist(
    categoryId: string,
    storeId: string | null,
  ): Promise<void> {
    const [category, store] = await Promise.all([
      this.prisma.category.findUnique({
        where: { id: categoryId },
        select: { id: true },
      }),
      storeId
        ? this.prisma.store.findUnique({
            where: { id: storeId },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    if (!category) {
      throw new NotFoundException(
        `Kategori dengan id ${categoryId} tidak ditemukan.`,
      );
    }

    if (storeId && !store) {
      throw new NotFoundException(`Toko dengan id ${storeId} tidak ditemukan.`);
    }
  }

  private async assertUniqueIdentifiers(
    storeId: string | null,
    sku: string,
    slug: string,
  ): Promise<void> {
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
  }

  private async findActiveDetail(
    where: Prisma.ProductWhereInput,
    notFoundMessage: string,
  ) {
    const product = await this.prisma.product.findFirst({
      where,
      include: PRODUCT_DETAIL_INCLUDE,
    });

    if (!product) {
      throw new NotFoundException(notFoundMessage);
    }

    return mapProductDetail(product);
  }
}

export type {
  ProductDetailResponse,
  ProductListItemResponse,
} from './products.mapper.js';
