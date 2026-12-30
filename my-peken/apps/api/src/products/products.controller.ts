import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ActorUserId } from '../common/decorators/actor-user-id.decorator.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { ProductsSearchService } from './products-search.service.js';
import { ProductsService } from './products.service.js';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly productsSearchService: ProductsSearchService,
  ) {}

  @Post()
  create(@Body() dto: CreateProductDto) {
    return this.productsService.create(dto);
  }

  @Get()
  findAll(
    @Query() query: QueryProductsDto,
    @ActorUserId({ required: false }) userId?: string,
  ) {
    return this.productsSearchService.search(query, userId);
  }

  @Get('store/:storeSlug/:productSlug')
  findByStoreAndSlug(
    @Param('storeSlug') storeSlug: string,
    @Param('productSlug') productSlug: string,
  ) {
    return this.productsService.findByStoreAndSlug(storeSlug, productSlug);
  }

  @Get(':idOrSlug')
  findOne(@Param('idOrSlug') idOrSlug: string) {
    return this.productsService.findOne(idOrSlug);
  }
}
