import type { CreateProductDto } from './dto/create-product.dto.js';
import type { QueryProductsDto } from './dto/query-products.dto.js';
import type { QuerySellerProductsDto } from './dto/query-seller-products.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsController } from './products.controller.js';
import type { ProductsService } from './products.service.js';

const USER_ID = '11111111-1111-4111-8111-111111111111';
const PRODUCT_ID = '22222222-2222-4222-8222-222222222222';

describe('ProductsController', () => {
  let controller: ProductsController;
  let productsService: {
    create: ReturnType<typeof vi.fn>;
    findAll: ReturnType<typeof vi.fn>;
    findAllForSeller: ReturnType<typeof vi.fn>;
    findOneForSeller: ReturnType<typeof vi.fn>;
    findByStoreAndSlug: ReturnType<typeof vi.fn>;
    findOne: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    remove: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    productsService = {
      create: vi.fn().mockResolvedValue({ id: PRODUCT_ID }),
      findAll: vi.fn().mockResolvedValue({ data: [] }),
      findAllForSeller: vi.fn().mockResolvedValue({ data: [] }),
      findOneForSeller: vi.fn().mockResolvedValue({ id: PRODUCT_ID }),
      findByStoreAndSlug: vi.fn().mockResolvedValue({ id: PRODUCT_ID }),
      findOne: vi.fn().mockResolvedValue({ id: PRODUCT_ID }),
      update: vi.fn().mockResolvedValue({ id: PRODUCT_ID, isActive: false }),
      remove: vi.fn().mockResolvedValue({ id: PRODUCT_ID, deleted: true }),
    };

    controller = new ProductsController(
      productsService as unknown as ProductsService,
    );
  });

  it('delegates create with dto and actor userId', async () => {
    const dto = { title: 'Produk A' } as CreateProductDto;
    await controller.create(dto, USER_ID);
    expect(productsService.create).toHaveBeenCalledWith(dto, USER_ID);
  });

  it('delegates findAll with optional userId', async () => {
    const query: QueryProductsDto = { page: 1, limit: 10 };
    await controller.findAll(query, USER_ID);
    expect(productsService.findAll).toHaveBeenCalledWith(query, USER_ID);
  });

  it('delegates findAllForSeller with query and userId', async () => {
    const query: QuerySellerProductsDto = { status: 'hidden' };
    await controller.findAllForSeller(query, USER_ID);
    expect(productsService.findAllForSeller).toHaveBeenCalledWith(
      query,
      USER_ID,
    );
  });

  it('delegates findOneForSeller with id and userId', async () => {
    await controller.findOneForSeller(PRODUCT_ID, USER_ID);
    expect(productsService.findOneForSeller).toHaveBeenCalledWith(
      PRODUCT_ID,
      USER_ID,
    );
  });

  it('delegates findByStoreAndSlug', async () => {
    await controller.findByStoreAndSlug('toko-bali', 'kopi-bali');
    expect(productsService.findByStoreAndSlug).toHaveBeenCalledWith(
      'toko-bali',
      'kopi-bali',
    );
  });

  it('delegates findOne', async () => {
    await controller.findOne('kopi-bali');
    expect(productsService.findOne).toHaveBeenCalledWith('kopi-bali');
  });

  it('delegates update with id, dto, and userId', async () => {
    const dto: UpdateProductDto = { isActive: false };
    await controller.update(PRODUCT_ID, dto, USER_ID);
    expect(productsService.update).toHaveBeenCalledWith(
      PRODUCT_ID,
      dto,
      USER_ID,
    );
  });

  it('delegates remove with id and userId', async () => {
    await controller.remove(PRODUCT_ID, USER_ID);
    expect(productsService.remove).toHaveBeenCalledWith(PRODUCT_ID, USER_ID);
  });
});
