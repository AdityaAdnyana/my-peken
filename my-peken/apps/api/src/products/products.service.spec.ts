import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import type { DistanceProvider } from '../integrations/maps/distance.provider.js';
import type { LocationsService } from '../locations/locations.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import { ProductsService } from './products.service.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const OTHER_USER_ID = '99999999-9999-4999-8999-999999999999';
const STORE_ID = '22222222-2222-4222-8222-222222222222';
const CATEGORY_ID = '33333333-3333-4333-8333-333333333333';
const PRODUCT_ID = '44444444-4444-4444-8444-444444444444';
const VARIANT_ID_1 = '55555555-5555-4555-8555-555555555555';
const VARIANT_ID_2 = '66666666-6666-4666-8666-666666666666';
const TAG_ID_1 = '77777777-7777-4777-8777-777777777777';
const TAG_ID_2 = '88888888-8888-4888-8888-888888888888';

function buildProductDetailRecord(overrides: Record<string, unknown> = {}) {
  const now = new Date('2026-12-30T00:00:00.000Z');
  return {
    id: PRODUCT_ID,
    storeId: STORE_ID,
    categoryId: CATEGORY_ID,
    title: 'Kopi Kintamani 250g',
    slug: 'kopi-kintamani-250g',
    description: 'Biji kopi arabika asli Kintamani.',
    brand: 'Kopi Bali',
    sku: 'KOPI-001',
    hook: 'Segar dari Bali',
    basePrice: 75000,
    discountPercentage: 10,
    stock: 25,
    minimumOrderQuantity: 1,
    weightGrams: 250,
    widthCm: 10,
    heightCm: 18,
    lengthCm: 7,
    warrantyInformation: 'Garansi 7 hari',
    shippingInformation: 'Dikirim 1 hari',
    returnPolicy: 'Retur 7 hari',
    thumbnailUrl: 'https://cdn.example.com/kopi.jpg',
    soldCount: 3,
    isActive: true,
    createdAt: now,
    updatedAt: now,
    category: {
      id: CATEGORY_ID,
      name: 'Minuman',
      slug: 'minuman',
      icon: null,
    },
    store: {
      id: STORE_ID,
      ownerId: USER_ID,
      isActive: true,
      name: 'Warung Bali',
      slug: 'warung-bali',
      badge: 'Verified',
      description: 'Toko UMKM Bali',
      processTimeEstimate: '1 hari',
      originAddress: 'Denpasar',
      city: 'Denpasar',
      province: 'Bali',
      latitude: -8.65,
      longitude: 115.22,
    },
    images: [
      {
        id: 'img-1',
        imageUrl: 'https://cdn.example.com/kopi-2.jpg',
        altText: 'Tampak belakang',
        sortOrder: 0,
      },
    ],
    tags: [
      {
        tag: { id: TAG_ID_1, name: 'Kopi', slug: 'kopi' },
      },
    ],
    variants: [
      {
        id: VARIANT_ID_1,
        sku: 'KOPI-001-BIJI',
        name: 'Whole Bean',
        description: 'Biji utuh',
        priceDelta: 0,
        stock: 15,
      },
      {
        id: VARIANT_ID_2,
        sku: 'KOPI-001-BUBUK',
        name: 'Bubuk Halus',
        description: 'Giling halus',
        priceDelta: 5000,
        stock: 10,
      },
    ],
    ...overrides,
  };
}

function createPrismaMock() {
  const tx = {
    product: {
      create: vi.fn(),
      update: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
    productImage: {
      createMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    tag: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    productTag: {
      createMany: vi.fn(),
      deleteMany: vi.fn(),
    },
    productVariant: {
      createMany: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
  };

  const prisma = {
    category: {
      findUnique: vi.fn(),
    },
    store: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
    },
    product: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      findMany: vi.fn(),
      count: vi.fn(),
      delete: vi.fn(),
    },
    productVariant: {
      findFirst: vi.fn(),
    },
    $transaction: vi.fn((callback: (client: typeof tx) => unknown) =>
      callback(tx),
    ),
    tx,
  };

  return prisma;
}

describe('ProductsService (Seller CRUD)', () => {
  let prisma: ReturnType<typeof createPrismaMock>;
  let service: ProductsService;

  beforeEach(() => {
    prisma = createPrismaMock();
    service = new ProductsService(
      prisma as unknown as PrismaService,
      { resolveOriginCoordinates: vi.fn() } as unknown as LocationsService,
      { calculateDistancesKm: vi.fn() } as unknown as DistanceProvider,
    );
  });

  describe('create', () => {
    const baseDto = {
      categoryId: CATEGORY_ID,
      title: 'Kopi Kintamani 250g',
      description: 'Biji kopi arabika asli Kintamani.',
      sku: 'KOPI-001',
      basePrice: 75000,
      discountPercentage: 10,
      stock: 99,
      thumbnailUrl: 'https://cdn.example.com/kopi.jpg',
    };

    const buildCreateDto = (
      overrides: Partial<CreateProductDto> = {},
    ): CreateProductDto => ({
      ...baseDto,
      ...overrides,
    });

    it('creates a product with auto-slug, active store lookup, images, tags, and variants', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
      prisma.store.findMany.mockResolvedValue([
        { id: STORE_ID, isActive: true },
      ]);
      prisma.product.findUnique.mockResolvedValue(null);
      prisma.product.findFirst
        .mockResolvedValueOnce({ id: 'existing-slug' })
        .mockResolvedValueOnce(null);
      prisma.productVariant.findFirst.mockResolvedValue(null);
      prisma.tx.product.create.mockResolvedValue({ id: PRODUCT_ID });
      prisma.tx.tag.findFirst
        .mockResolvedValueOnce({ id: TAG_ID_1 })
        .mockResolvedValueOnce(null);
      prisma.tx.tag.create.mockResolvedValue({ id: TAG_ID_2 });
      prisma.tx.product.findUniqueOrThrow.mockResolvedValue(
        buildProductDetailRecord({
          slug: 'kopi-kintamani-250g-2',
          isActive: false,
        }),
      );

      const result = await service.create(
        buildCreateDto({
          isActive: false,
          images: [{ imageUrl: ' https://cdn.example.com/kopi-2.jpg ' }],
          tags: ['Kopi', 'Bali Organik', 'kopi'],
          variants: [
            { sku: 'KOPI-001-BIJI', name: 'Whole Bean', stock: 15 },
            {
              sku: 'KOPI-001-BUBUK',
              name: 'Bubuk Halus',
              priceDelta: 5000,
              stock: 10,
            },
          ],
        }),
        USER_ID,
      );

      expect(prisma.tx.product.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            storeId: STORE_ID,
            slug: 'kopi-kintamani-250g-2',
            stock: 25,
            isActive: false,
          }),
        }),
      );
      expect(prisma.tx.productImage.createMany).toHaveBeenCalledWith({
        data: [
          {
            productId: PRODUCT_ID,
            imageUrl: 'https://cdn.example.com/kopi-2.jpg',
            altText: null,
            sortOrder: 0,
          },
        ],
      });
      expect(prisma.tx.tag.create).toHaveBeenCalledTimes(1);
      expect(prisma.tx.productTag.createMany).toHaveBeenCalledWith({
        data: [
          { productId: PRODUCT_ID, tagId: TAG_ID_1 },
          { productId: PRODUCT_ID, tagId: TAG_ID_2 },
        ],
        skipDuplicates: true,
      });
      expect(prisma.tx.productVariant.createMany).toHaveBeenCalledWith({
        data: [
          {
            productId: PRODUCT_ID,
            sku: 'KOPI-001-BIJI',
            name: 'Whole Bean',
            description: null,
            priceDelta: 0,
            stock: 15,
            isActive: true,
          },
          {
            productId: PRODUCT_ID,
            sku: 'KOPI-001-BUBUK',
            name: 'Bubuk Halus',
            description: null,
            priceDelta: 5000,
            stock: 10,
            isActive: true,
          },
        ],
      });
      expect(result.isActive).toBe(false);
      expect(result.variants[0]).not.toHaveProperty('isActive');
    });

    it('throws NotFoundException when category does not exist', async () => {
      prisma.category.findUnique.mockResolvedValue(null);
      await expect(
        service.create(buildCreateDto(), USER_ID),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws NotFoundException when explicit storeId does not exist', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
      prisma.store.findUnique.mockResolvedValue(null);

      await expect(
        service.create(buildCreateDto({ storeId: STORE_ID }), USER_ID),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('throws ForbiddenException when seller has no store or store is inactive or not owned', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
      prisma.store.findMany.mockResolvedValueOnce([]);
      await expect(
        service.create(buildCreateDto(), USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);

      prisma.store.findMany.mockResolvedValueOnce([
        { id: STORE_ID, isActive: false },
      ]);
      await expect(
        service.create(buildCreateDto(), USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);

      prisma.store.findUnique.mockResolvedValueOnce({
        id: STORE_ID,
        ownerId: OTHER_USER_ID,
        isActive: true,
      });
      await expect(
        service.create(buildCreateDto({ storeId: STORE_ID }), USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });

    it('throws ConflictException on duplicate SKU, slug, or variant SKU', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
      prisma.store.findMany.mockResolvedValue([
        { id: STORE_ID, isActive: true },
      ]);

      prisma.product.findUnique.mockResolvedValueOnce({ id: 'dup-sku' });
      await expect(
        service.create(buildCreateDto(), USER_ID),
      ).rejects.toBeInstanceOf(ConflictException);

      prisma.product.findUnique.mockResolvedValueOnce(null);
      prisma.product.findFirst.mockResolvedValueOnce({ id: 'dup-slug' });
      await expect(
        service.create(buildCreateDto({ slug: 'kopi-kintamani' }), USER_ID),
      ).rejects.toBeInstanceOf(ConflictException);

      prisma.product.findUnique.mockResolvedValueOnce(null);
      prisma.product.findFirst.mockResolvedValueOnce(null);
      prisma.productVariant.findFirst.mockResolvedValueOnce({
        sku: 'KOPI-001-BIJI',
      });
      await expect(
        service.create(
          buildCreateDto({
            slug: 'kopi-kintamani',
            variants: [{ sku: 'KOPI-001-BIJI', name: 'Whole Bean' }],
          }),
          USER_ID,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('throws BadRequestException on duplicate variant SKU in payload or negative variant price', async () => {
      prisma.category.findUnique.mockResolvedValue({ id: CATEGORY_ID });
      prisma.store.findMany.mockResolvedValue([
        { id: STORE_ID, isActive: true },
      ]);
      prisma.product.findUnique.mockResolvedValue(null);
      prisma.product.findFirst.mockResolvedValue(null);

      await expect(
        service.create(
          buildCreateDto({
            variants: [
              { sku: 'DUP', name: 'A' },
              { sku: 'DUP', name: 'B' },
            ],
          }),
          USER_ID,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      await expect(
        service.create(
          buildCreateDto({
            basePrice: 10000,
            variants: [{ sku: 'NEG', name: 'Murah', priceDelta: -15000 }],
          }),
          USER_ID,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('findAllForSeller', () => {
    it('returns active and hidden products when status is all and filters by status/keyword/category', async () => {
      const listRow = {
        ...buildProductDetailRecord({ isActive: false }),
        store: {
          id: STORE_ID,
          name: 'Warung Bali',
          slug: 'warung-bali',
          city: 'Denpasar',
          province: 'Bali',
          latitude: -8.65,
          longitude: 115.22,
        },
      };
      prisma.product.findMany.mockResolvedValue([listRow]);
      prisma.product.count.mockResolvedValue(1);

      const allResult = await service.findAllForSeller(
        {
          status: 'all',
          keyword: 'kopi',
          category: 'minuman',
          sort: 'stock_asc',
        },
        USER_ID,
      );

      expect(allResult.data).toHaveLength(1);
      expect(allResult.data[0]?.isActive).toBe(false);
      expect(prisma.product.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({
            store: { ownerId: USER_ID },
            OR: expect.any(Array),
            category: { OR: [{ slug: 'minuman' }, { id: 'minuman' }] },
          }),
          orderBy: [{ stock: 'asc' }, { createdAt: 'desc' }],
        }),
      );

      await service.findAllForSeller({ status: 'hidden' }, USER_ID);
      expect(prisma.product.findMany).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ isActive: false }),
        }),
      );

      await service.findAllForSeller({ status: 'active' }, USER_ID);
      expect(prisma.product.findMany).toHaveBeenLastCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ isActive: true }),
        }),
      );
    });

    it('throws ForbiddenException when filtering by a store not owned by seller', async () => {
      prisma.store.findUnique.mockResolvedValue({
        id: STORE_ID,
        ownerId: OTHER_USER_ID,
      });

      await expect(
        service.findAllForSeller({ storeId: STORE_ID }, USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });

  describe('findOneForSeller', () => {
    it('returns hidden product owned by seller without exposing isActive on variants', async () => {
      prisma.product.findUnique.mockResolvedValue(
        buildProductDetailRecord({ isActive: false }),
      );

      const result = await service.findOneForSeller(PRODUCT_ID, USER_ID);
      expect(result.isActive).toBe(false);
      expect(result.variants).toHaveLength(2);
      expect(result.variants[0]).not.toHaveProperty('isActive');
    });

    it('throws NotFoundException and ForbiddenException appropriately', async () => {
      prisma.product.findUnique.mockResolvedValueOnce(null);
      await expect(
        service.findOneForSeller(PRODUCT_ID, USER_ID),
      ).rejects.toBeInstanceOf(NotFoundException);

      prisma.product.findUnique.mockResolvedValueOnce(
        buildProductDetailRecord({
          store: {
            ...buildProductDetailRecord().store,
            ownerId: OTHER_USER_ID,
          },
        }),
      );
      await expect(
        service.findOneForSeller(PRODUCT_ID, USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);
    });
  });

  describe('update', () => {
    function buildExisting(overrides: Record<string, unknown> = {}) {
      return {
        id: PRODUCT_ID,
        storeId: STORE_ID,
        slug: 'kopi-kintamani-250g',
        sku: 'KOPI-001',
        basePrice: 75000,
        stock: 25,
        store: {
          id: STORE_ID,
          ownerId: USER_ID,
          isActive: true,
        },
        variants: [
          { id: VARIANT_ID_1, sku: 'SKU-A', priceDelta: 0, stock: 15 },
          { id: VARIANT_ID_2, sku: 'SKU-B', priceDelta: 5000, stock: 10 },
        ],
        ...overrides,
      };
    }

    it('updates visibility isActive via PATCH without touching relations', async () => {
      prisma.product.findUnique.mockResolvedValue(buildExisting());
      prisma.tx.product.findUniqueOrThrow.mockResolvedValue(
        buildProductDetailRecord({ isActive: false }),
      );

      const result = await service.update(
        PRODUCT_ID,
        { isActive: false },
        USER_ID,
      );

      expect(prisma.tx.product.update).toHaveBeenCalledWith({
        where: { id: PRODUCT_ID },
        data: { isActive: false },
      });
      expect(prisma.tx.productImage.deleteMany).not.toHaveBeenCalled();
      expect(prisma.tx.productTag.deleteMany).not.toHaveBeenCalled();
      expect(prisma.tx.productVariant.deleteMany).not.toHaveBeenCalled();
      expect(result.isActive).toBe(false);
    });

    it('syncs variants including SKU swap, deletion, creation, and stock recalculation', async () => {
      prisma.product.findUnique.mockResolvedValue(buildExisting());
      prisma.productVariant.findFirst.mockResolvedValue(null);
      prisma.tx.product.findUniqueOrThrow.mockResolvedValue(
        buildProductDetailRecord({ stock: 30 }),
      );

      await service.update(
        PRODUCT_ID,
        {
          images: [],
          tags: [],
          variants: [
            {
              id: VARIANT_ID_1,
              sku: 'SKU-B',
              name: 'Swap ke B',
              priceDelta: 0,
              stock: 5,
            },
            {
              id: VARIANT_ID_2,
              sku: 'SKU-A',
              name: 'Swap ke A',
              priceDelta: 2000,
              stock: 10,
            },
            {
              sku: 'SKU-C',
              name: 'Varian Baru',
              priceDelta: 1000,
              stock: 15,
            },
          ],
        },
        USER_ID,
      );

      expect(prisma.tx.product.update).toHaveBeenCalledWith({
        where: { id: PRODUCT_ID },
        data: { stock: 30 },
      });
      expect(prisma.tx.productImage.deleteMany).toHaveBeenCalledWith({
        where: { productId: PRODUCT_ID },
      });
      expect(prisma.tx.productImage.createMany).not.toHaveBeenCalled();
      expect(prisma.tx.productTag.deleteMany).toHaveBeenCalledWith({
        where: { productId: PRODUCT_ID },
      });
      expect(prisma.tx.productTag.createMany).not.toHaveBeenCalled();
      expect(prisma.tx.productVariant.deleteMany).toHaveBeenCalledWith({
        where: {
          productId: PRODUCT_ID,
          id: { notIn: [VARIANT_ID_1, VARIANT_ID_2] },
        },
      });
      expect(prisma.tx.productVariant.update).toHaveBeenCalledWith({
        where: { id: VARIANT_ID_1 },
        data: { sku: `__tmp_${VARIANT_ID_1}` },
      });
      expect(prisma.tx.productVariant.update).toHaveBeenCalledWith({
        where: { id: VARIANT_ID_1 },
        data: {
          sku: 'SKU-B',
          name: 'Swap ke B',
          description: null,
          priceDelta: 0,
          stock: 5,
          isActive: true,
        },
      });
      expect(prisma.tx.productVariant.createMany).toHaveBeenCalledWith({
        data: [
          {
            productId: PRODUCT_ID,
            sku: 'SKU-C',
            name: 'Varian Baru',
            description: null,
            priceDelta: 1000,
            stock: 15,
            isActive: true,
          },
        ],
      });
    });

    it('rejects unknown variant id, negative existing variant price on basePrice drop, and ownership/status errors', async () => {
      prisma.product.findUnique.mockResolvedValueOnce(
        buildExisting({
          store: { id: STORE_ID, ownerId: OTHER_USER_ID, isActive: true },
        }),
      );
      await expect(
        service.update(PRODUCT_ID, { isActive: false }, USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);

      prisma.product.findUnique.mockResolvedValueOnce(
        buildExisting({
          store: { id: STORE_ID, ownerId: USER_ID, isActive: false },
        }),
      );
      await expect(
        service.update(PRODUCT_ID, { isActive: false }, USER_ID),
      ).rejects.toBeInstanceOf(ForbiddenException);

      prisma.product.findUnique.mockResolvedValueOnce(buildExisting());
      await expect(
        service.update(
          PRODUCT_ID,
          {
            variants: [
              {
                id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
                sku: 'UNKNOWN',
                name: 'Unknown',
              },
            ],
          },
          USER_ID,
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      prisma.product.findUnique.mockResolvedValueOnce(
        buildExisting({
          variants: [
            { id: VARIANT_ID_1, sku: 'SKU-NEG', priceDelta: -50000, stock: 5 },
          ],
        }),
      );
      await expect(
        service.update(PRODUCT_ID, { basePrice: 10000 }, USER_ID),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('throws ConflictException when updated SKU or slug already exists', async () => {
      prisma.product.findUnique.mockResolvedValue(buildExisting());
      prisma.product.findFirst.mockResolvedValueOnce({ id: 'other-product' });

      await expect(
        service.update(PRODUCT_ID, { sku: 'KOPI-999' }, USER_ID),
      ).rejects.toBeInstanceOf(ConflictException);

      prisma.product.findFirst.mockResolvedValueOnce({ id: 'other-product' });
      await expect(
        service.update(PRODUCT_ID, { slug: 'kopi-lain' }, USER_ID),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });

  describe('remove', () => {
    it('deletes an owned product from an active store', async () => {
      prisma.product.findUnique.mockResolvedValue({
        id: PRODUCT_ID,
        title: 'Kopi Kintamani 250g',
        store: { id: STORE_ID, ownerId: USER_ID, isActive: true },
      });
      prisma.product.delete.mockResolvedValue({ id: PRODUCT_ID });

      const result = await service.remove(PRODUCT_ID, USER_ID);
      expect(prisma.product.delete).toHaveBeenCalledWith({
        where: { id: PRODUCT_ID },
      });
      expect(result).toEqual({
        id: PRODUCT_ID,
        deleted: true,
        message: 'Produk "Kopi Kintamani 250g" berhasil dihapus.',
      });
    });

    it('throws NotFoundException or ForbiddenException when missing or unauthorized', async () => {
      prisma.product.findUnique.mockResolvedValueOnce(null);
      await expect(service.remove(PRODUCT_ID, USER_ID)).rejects.toBeInstanceOf(
        NotFoundException,
      );

      prisma.product.findUnique.mockResolvedValueOnce({
        id: PRODUCT_ID,
        title: 'Kopi',
        store: { id: STORE_ID, ownerId: OTHER_USER_ID, isActive: true },
      });
      await expect(service.remove(PRODUCT_ID, USER_ID)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });
  });
});
