import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminJwtGuard } from '../admin-auth/guards/admin-jwt.guard.js';
import {
  QueryMasterDataDto,
  QueryUsersDto,
} from './dto/query-master-data.dto.js';
import { SuspendEntityDto } from './dto/suspend-entity.dto.js';
import { MasterDataService } from './master-data.service.js';

@ApiTags('Master Data')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard)
@Controller('master-data')
export class MasterDataController {
  constructor(private readonly masterDataService: MasterDataService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Ringkasan dashboard KYC, pengguna, dan toko' })
  getSummary() {
    return this.masterDataService.getSummary();
  }

  @Get('users')
  @ApiOperation({ summary: 'Daftar pengguna dengan filter dan pagination' })
  findUsers(@Query() query: QueryUsersDto) {
    return this.masterDataService.findUsers(query);
  }

  @Get('stores')
  @ApiOperation({ summary: 'Daftar toko dengan filter dan pagination' })
  findStores(@Query() query: QueryMasterDataDto) {
    return this.masterDataService.findStores(query);
  }

  @Patch('users/:id/suspend')
  @ApiOperation({ summary: 'Suspend akun pengguna sementara atau permanen' })
  suspendUser(@Param('id') id: string, @Body() dto: SuspendEntityDto) {
    return this.masterDataService.suspendUser(id, dto);
  }

  @Patch('users/:id/activate')
  @ApiOperation({ summary: 'Aktifkan kembali akun pengguna yang disuspend' })
  activateUser(@Param('id') id: string) {
    return this.masterDataService.activateUser(id);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Hapus akun pengguna beserta toko miliknya' })
  removeUser(@Param('id') id: string) {
    return this.masterDataService.removeUser(id);
  }

  @Patch('stores/:id/suspend')
  @ApiOperation({ summary: 'Suspend toko sementara atau permanen' })
  suspendStore(@Param('id') id: string, @Body() dto: SuspendEntityDto) {
    return this.masterDataService.suspendStore(id, dto);
  }

  @Patch('stores/:id/activate')
  @ApiOperation({ summary: 'Aktifkan kembali toko yang disuspend' })
  activateStore(@Param('id') id: string) {
    return this.masterDataService.activateStore(id);
  }

  @Delete('stores/:id')
  @ApiOperation({ summary: 'Hapus data toko dari master data' })
  removeStore(@Param('id') id: string) {
    return this.masterDataService.removeStore(id);
  }
}
