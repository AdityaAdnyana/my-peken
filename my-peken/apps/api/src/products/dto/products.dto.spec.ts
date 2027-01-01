import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate, type ValidationError } from 'class-validator';
import { CreateProductDto } from './create-product.dto.js';
import { UpdateProductDto } from './update-product.dto.js';

const CATEGORY_ID = '11111111-1111-4111-8111-111111111111';
const VARIANT_ID = '22222222-2222-4222-8222-222222222222';

function collectErrors(errors: ValidationError[]): string[] {
  const result: string[] = [];
  for (const error of errors) {
    if (error.constraints) {
      result.push(...Object.values(error.constraints));
    }
    if (error.children && error.children.length > 0) {
      result.push(...collectErrors(error.children));
    }
  }
  return result;
}

function collectConstraintKeys(errors: ValidationError[]): string[] {
  const result: string[] = [];
  for (const error of errors) {
    if (error.constraints) {
      result.push(...Object.keys(error.constraints));
    }
    if (error.children && error.children.length > 0) {
      result.push(...collectConstraintKeys(error.children));
    }
  }
  return result;
}

const VALIDATION_OPTIONS = {
  whitelist: true,
  forbidNonWhitelisted: true,
};

describe('Products DTO validation', () => {
  it('accepts CreateProductDto with nested images, tags, variants, isActive, and omitted slug', async () => {
    const dto = plainToInstance(CreateProductDto, {
      categoryId: CATEGORY_ID,
      title: 'Kopi Kintamani 250g',
      description: 'Biji kopi arabika asli Kintamani.',
      sku: 'KOPI-KINT-01',
      basePrice: 75000,
      discountPercentage: 10,
      minimumOrderQuantity: 1,
      weightGrams: 250,
      widthCm: 10,
      heightCm: 18,
      lengthCm: 7,
      warrantyInformation: 'Garansi segar 7 hari',
      shippingInformation: 'Dikirim dalam 1 hari',
      returnPolicy: 'Retur 7 hari',
      thumbnailUrl: 'https://cdn.example.com/kopi.jpg',
      isActive: false,
      images: [
        {
          imageUrl: 'https://cdn.example.com/kopi-2.jpg',
          altText: 'Tampak samping',
          sortOrder: 1,
        },
      ],
      tags: ['kopi', 'bali'],
      variants: [
        {
          sku: 'KOPI-KINT-01-BIJI',
          name: 'Whole Bean',
          description: 'Biji utuh',
          priceDelta: 0,
          stock: 15,
        },
      ],
    });

    const errors = await validate(dto, VALIDATION_OPTIONS);
    expect(errors).toHaveLength(0);
    expect(dto.isActive).toBe(false);
  });

  it('rejects isActive inside CreateProductDto variants', async () => {
    const dto = plainToInstance(CreateProductDto, {
      categoryId: CATEGORY_ID,
      title: 'Kopi Kintamani 250g',
      description: 'Biji kopi arabika.',
      sku: 'KOPI-KINT-01',
      basePrice: 75000,
      thumbnailUrl: 'https://cdn.example.com/kopi.jpg',
      variants: [
        {
          sku: 'KOPI-KINT-01-BIJI',
          name: 'Whole Bean',
          priceDelta: 0,
          stock: 10,
          isActive: false,
        },
      ],
    });

    const errors = await validate(dto, VALIDATION_OPTIONS);
    expect(collectConstraintKeys(errors)).toContain('whitelistValidation');
  });

  it('accepts UpdateProductDto for visibility toggle and variants with/without id', async () => {
    const hideDto = plainToInstance(UpdateProductDto, { isActive: false });
    expect(await validate(hideDto, VALIDATION_OPTIONS)).toHaveLength(0);

    const variantDto = plainToInstance(UpdateProductDto, {
      variants: [
        {
          id: VARIANT_ID,
          sku: 'KOPI-V1',
          name: 'Halus',
          priceDelta: 5000,
          stock: 12,
        },
        {
          sku: 'KOPI-V2',
          name: 'Kasar',
          priceDelta: 0,
          stock: 8,
        },
      ],
    });
    expect(await validate(variantDto, VALIDATION_OPTIONS)).toHaveLength(0);
  });

  it('rejects isActive inside UpdateProductDto variants', async () => {
    const dto = plainToInstance(UpdateProductDto, {
      variants: [
        {
          id: VARIANT_ID,
          sku: 'KOPI-V1',
          name: 'Halus',
          isActive: false,
        },
      ],
    });

    const errors = await validate(dto, VALIDATION_OPTIONS);
    expect(collectConstraintKeys(errors)).toContain('whitelistValidation');
  });

  it('returns Indonesian validation messages for invalid values', async () => {
    const dto = plainToInstance(CreateProductDto, {
      categoryId: 'not-a-uuid',
      title: '',
      description: 'Valid',
      sku: 'SKU-1',
      basePrice: -100,
      discountPercentage: 150,
      weightGrams: 0,
      minimumOrderQuantity: 0,
      thumbnailUrl: 'https://cdn.example.com/a.jpg',
      isActive: 'false',
    });

    const errors = await validate(dto, VALIDATION_OPTIONS);
    const messages = collectErrors(errors);

    expect(messages).toContain('categoryId harus berupa UUID yang valid.');
    expect(messages).toContain('title wajib diisi.');
    expect(messages).toContain('basePrice minimal 0.');
    expect(messages).toContain('discountPercentage maksimal 100.');
    expect(messages).toContain('weightGrams minimal 1.');
    expect(messages).toContain('minimumOrderQuantity minimal 1.');
    expect(messages).toContain('isActive harus berupa boolean.');
  });
});
