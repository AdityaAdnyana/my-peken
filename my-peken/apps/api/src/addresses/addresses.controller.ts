import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ActorUserId } from '../common/decorators/actor-user-id.decorator.js';
import { AddressesService } from './addresses.service.js';
import { CreateAddressDto } from './dto/create-address.dto.js';
import { QueryAddressesDto } from './dto/query-addresses.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';

@ApiTags('Addresses')
@ApiHeader({
  name: 'x-user-id',
  required: true,
  description: 'UUID akun pengguna',
})
@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post()
  @ApiOperation({ summary: 'Tambah alamat pengiriman baru (wilayah Sarbagita)' })
  create(@ActorUserId() userId: string, @Body() dto: CreateAddressDto) {
    return this.addressesService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Daftar alamat pengiriman milik pengguna aktif' })
  findAll(@ActorUserId() userId: string, @Query() query: QueryAddressesDto) {
    return this.addressesService.findAll(userId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detail satu alamat pengiriman milik pengguna' })
  findOne(@ActorUserId() userId: string, @Param('id') id: string) {
    return this.addressesService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Ubah alamat pengiriman milik pengguna' })
  update(
    @ActorUserId() userId: string,
    @Param('id') id: string,
    @Body() dto: UpdateAddressDto,
  ) {
    return this.addressesService.update(userId, id, dto);
  }

  @Patch(':id/primary')
  @ApiOperation({ summary: 'Tetapkan alamat sebagai Alamat Utama' })
  setPrimary(@ActorUserId() userId: string, @Param('id') id: string) {
    return this.addressesService.setPrimary(userId, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Hapus alamat pengiriman milik pengguna' })
  remove(@ActorUserId() userId: string, @Param('id') id: string) {
    return this.addressesService.remove(userId, id);
  }
}
