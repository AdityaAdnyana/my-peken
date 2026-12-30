import { Module } from '@nestjs/common';
import { LocationsModule } from '../locations/locations.module.js';
import { ProductsController } from './products.controller.js';
import { ProductsSearchService } from './products-search.service.js';
import { ProductsService } from './products.service.js';

@Module({
  imports: [LocationsModule],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsSearchService],
  exports: [ProductsService, ProductsSearchService],
})
export class ProductsModule {}
