import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { toNumber } from '../common/utils/decimal.util.js';
import { assertSarbagitaLocation } from '../common/utils/sarbagita.util.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  ADDRESS_SELECT,
  buildAddressCreateData,
  buildAddressUpdateData,
  buildAddressWhere,
  mapAddress,
  type AddressRow,
} from './addresses.mapper.js';
import type { CreateAddressDto } from './dto/create-address.dto.js';
import type { QueryAddressesDto } from './dto/query-addresses.dto.js';
import type { UpdateAddressDto } from './dto/update-address.dto.js';

type PrismaDbClient = PrismaService | Prisma.TransactionClient;

@Injectable()
export class AddressesService {
  constructor(private readonly prisma: PrismaService) {}

  private async findOwnedOrThrow(
    client: PrismaDbClient,
    userId: string,
    id: string,
  ): Promise<AddressRow> {
    const address = await client.userAddress.findUnique({
      where: { id },
      select: ADDRESS_SELECT,
    });

    if (!address) {
      throw new NotFoundException('Alamat tidak ditemukan.');
    }
    if (address.userId !== userId) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk mengakses alamat ini.',
      );
    }

    return address;
  }

  private async clearPrimary(
    tx: Prisma.TransactionClient,
    userId: string,
  ): Promise<void> {
    await tx.userAddress.updateMany({
      where: { userId, isPrimary: true },
      data: { isPrimary: false },
    });
  }

  private async promoteNextPrimary(
    tx: Prisma.TransactionClient,
    userId: string,
    excludeId: string,
  ): Promise<boolean> {
    const nextPrimary = await tx.userAddress.findFirst({
      where: { userId, id: { not: excludeId } },
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
      select: { id: true },
    });

    if (!nextPrimary) {
      return false;
    }

    await tx.userAddress.update({
      where: { id: nextPrimary.id },
      data: { isPrimary: true },
      select: { id: true },
    });
    return true;
  }

  async findAll(userId: string, query: QueryAddressesDto = {}) {
    const rows = await this.prisma.userAddress.findMany({
      where: buildAddressWhere(userId, query.search),
      orderBy: [{ isPrimary: 'desc' }, { updatedAt: 'desc' }],
      select: ADDRESS_SELECT,
    });

    return rows.map(mapAddress);
  }

  async findOne(userId: string, id: string) {
    const address = await this.findOwnedOrThrow(this.prisma, userId, id);
    return mapAddress(address);
  }

  async create(userId: string, dto: CreateAddressDto) {
    const province = dto.province.trim();
    const city = assertSarbagitaLocation({
      city: dto.city,
      province,
      latitude: dto.latitude,
      longitude: dto.longitude,
    });

    return this.prisma.$transaction(async (tx) => {
      const existingPrimary = await tx.userAddress.findFirst({
        where: { userId, isPrimary: true },
        select: { id: true },
      });
      const shouldBePrimary = !existingPrimary || dto.isPrimary === true;

      if (shouldBePrimary && existingPrimary) {
        await this.clearPrimary(tx, userId);
      }

      const created = await tx.userAddress.create({
        data: buildAddressCreateData(
          userId,
          dto,
          city,
          province,
          shouldBePrimary,
        ),
        select: ADDRESS_SELECT,
      });

      return mapAddress(created);
    });
  }

  async update(userId: string, id: string, dto: UpdateAddressDto) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await this.findOwnedOrThrow(tx, userId, id);
      const province =
        dto.province !== undefined ? dto.province.trim() : existing.province;
      const city = assertSarbagitaLocation({
        city: dto.city !== undefined ? dto.city : existing.city,
        province,
        latitude:
          dto.latitude !== undefined ? dto.latitude : toNumber(existing.latitude),
        longitude:
          dto.longitude !== undefined
            ? dto.longitude
            : toNumber(existing.longitude),
      });

      let nextIsPrimary = existing.isPrimary;

      if (dto.isPrimary === true && !existing.isPrimary) {
        await this.clearPrimary(tx, userId);
        nextIsPrimary = true;
      } else if (dto.isPrimary === false && existing.isPrimary) {
        const promoted = await this.promoteNextPrimary(tx, userId, id);
        if (!promoted) {
          throw new BadRequestException(
            'Minimal satu alamat harus ditetapkan sebagai Alamat Utama.',
          );
        }
        nextIsPrimary = false;
      }

      const updated = await tx.userAddress.update({
        where: { id },
        data: buildAddressUpdateData(dto, city, province, nextIsPrimary),
        select: ADDRESS_SELECT,
      });

      return mapAddress(updated);
    });
  }

  async setPrimary(userId: string, id: string) {
    return this.prisma.$transaction(async (tx) => {
      const existing = await this.findOwnedOrThrow(tx, userId, id);
      if (existing.isPrimary) {
        return mapAddress(existing);
      }

      await this.clearPrimary(tx, userId);
      const updated = await tx.userAddress.update({
        where: { id },
        data: { isPrimary: true },
        select: ADDRESS_SELECT,
      });

      return mapAddress(updated);
    });
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const existing = await this.findOwnedOrThrow(tx, userId, id);
      await tx.userAddress.delete({ where: { id } });

      if (existing.isPrimary) {
        await this.promoteNextPrimary(tx, userId, id);
      }
    });
  }
}
