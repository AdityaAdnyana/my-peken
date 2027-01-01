import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ActorUserId } from '../common/decorators/actor-user-id.decorator.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { QueryProductsDto } from './dto/query-products.dto.js';
import { QuerySellerProductsDto } from './dto/query-seller-products.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { ProductsService } from './products.service.js';

const productIdPipe = new ParseUUIDPipe({
  exceptionFactory: () =>
    new BadRequestException(
      'Parameter id produk harus berupa UUID yang valid.',
    ),
});

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() dto: CreateProductDto, @ActorUserId() userId: string) {
    return this.productsService.create(dto, userId);
  }

  @Get()
  findAll(
    @Query() query: QueryProductsDto,
    @ActorUserId({ required: false }) userId?: string,
  ) {
    return this.productsService.findAll(query, userId);
  }

  @Get('seller')
  findAllForSeller(
    @Query() query: QuerySellerProductsDto,
    @ActorUserId() userId: string,
  ) {
    return this.productsService.findAllForSeller(query, userId);
  }

  @Get('seller/:id')
  findOneForSeller(
    @Param('id', productIdPipe) id: string,
    @ActorUserId() userId: string,
  ) {
    return this.productsService.findOneForSeller(id, userId);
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

  @Patch(':id')
  update(
    @Param('id', productIdPipe) id: string,
    @Body() dto: UpdateProductDto,
    @ActorUserId() userId: string,
  ) {
    return this.productsService.update(id, dto, userId);
  }

  @Delete(':id')
  remove(
    @Param('id', productIdPipe) id: string,
    @ActorUserId() userId: string,
  ) {
    return this.productsService.remove(id, userId);
  }
}
