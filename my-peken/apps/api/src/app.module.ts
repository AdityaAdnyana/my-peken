import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AddressesModule } from './addresses/addresses.module.js';
import { AdminAuthModule } from './admin-auth/admin-auth.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { CategoriesModule } from './categories/categories.module.js';
import { LoggerMiddleware } from './common/middleware/logger.middleware.js';
import { IntegrationsModule } from './integrations/integrations.module.js';
import { KycModule } from './kyc/kyc.module.js';
import { LocationsModule } from './locations/locations.module.js';
import { MasterDataModule } from './master-data/master-data.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const ttl = Number(config.get('THROTTLE_TTL')) || 60000;
        const limit = Number(config.get('THROTTLE_LIMIT')) || 100;
        return { throttlers: [{ ttl, limit }] };
      },
    }),
    PrismaModule,
    IntegrationsModule,
    CategoriesModule,
    LocationsModule,
    ProductsModule,
    KycModule,
    MasterDataModule,
    AdminAuthModule,
    AddressesModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(LoggerMiddleware).forRoutes('{*splat}');
  }
}
