import { Module } from '@nestjs/common';
import { AdminAuthModule } from '../admin-auth/admin-auth.module.js';
import { KycController } from './kyc.controller.js';
import { KycService } from './kyc.service.js';

@Module({
  imports: [AdminAuthModule],
  controllers: [KycController],
  providers: [KycService],
})
export class KycModule {}
