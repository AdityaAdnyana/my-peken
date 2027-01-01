import { Test, TestingModule } from '@nestjs/testing';
import { LocationsService } from '../locations/locations.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ProductsSearchService } from './products-search.service.js';

describe('ProductsSearchService', () => {
  let service: ProductsSearchService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsSearchService,
        { provide: PrismaService, useValue: {} },
        { provide: LocationsService, useValue: {} },
      ],
    }).compile();

    service = module.get<ProductsSearchService>(ProductsSearchService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
