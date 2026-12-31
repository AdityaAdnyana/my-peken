import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CategoriesModule } from './categories/categories.module.js';
import { IntegrationsModule } from './integrations/integrations.module.js';
import { KycModule } from './kyc/kyc.module.js';
import { LocationsModule } from './locations/locations.module.js';
import { MasterDataModule } from './master-data/master-data.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    IntegrationsModule,
    CategoriesModule,
    LocationsModule,
    ProductsModule,
    KycModule,
    MasterDataModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
