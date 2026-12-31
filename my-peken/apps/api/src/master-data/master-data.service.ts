import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { buildPaginatedResponse, resolvePagination } from '../common/utils/pagination.util.js';
import { ModerationStatus, Prisma, UserRole } from '../generated/prisma/client.js';
import { formatKycCounts } from '../kyc/kyc.mapper.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { QueryMasterDataDto, QueryUsersDto } from './dto/query-master-data.dto.js';
import type { SuspendEntityDto } from './dto/suspend-entity.dto.js';
import {
  buildStoreWhere,
  buildSuspendPayload,
  buildUserWhere,
  formatModerationCounts,
  mapMasterStore,
  mapMasterUser,
  MASTER_STORE_SELECT,
  MASTER_USER_SELECT,
} from './master-data.mapper.js';

const ACTIVE_MODERATION = {
  status: ModerationStatus.ACTIVE,
  suspendedUntil: null,
  suspendReason: null,
};

const expiredWhere = () => ({
  status: ModerationStatus.SUSPENDED_TEMPORARY,
  suspendedUntil: { lte: new Date() },
});

@Injectable()
export class MasterDataService {
  constructor(private readonly prisma: PrismaService) {}

  private rethrowNotFound(error: unknown, message: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      throw new NotFoundException(message);
    }
    throw error;
  }

  private async releaseExpiredUsers(): Promise<void> {
    await this.prisma.user.updateMany({ where: expiredWhere(), data: ACTIVE_MODERATION });
  }

  private async releaseExpiredStores(): Promise<void> {
    await this.prisma.store.updateMany({
      where: expiredWhere(),
      data: { ...ACTIVE_MODERATION, isActive: true },
    });
  }

  private async ensureModerableUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, fullName: true },
    });
    if (!user) throw new NotFoundException(`Pengguna dengan id ${id} tidak ditemukan.`);
    if (user.role === UserRole.ADMIN) {
      throw new BadRequestException('Akun admin tidak dapat dimoderasi atau dihapus.');
    }
    return user;
  }

  private async updateUserModeration(id: string, data: Prisma.UserUpdateInput) {
    await this.ensureModerableUser(id);
    try {
      const updated = await this.prisma.user.update({ where: { id }, data, select: MASTER_USER_SELECT });
      return mapMasterUser(updated);
    } catch (error) {
      this.rethrowNotFound(error, `Pengguna dengan id ${id} tidak ditemukan.`);
    }
  }

  private async updateStoreModeration(id: string, data: Prisma.StoreUpdateInput) {
    try {
      const updated = await this.prisma.store.update({ where: { id }, data, select: MASTER_STORE_SELECT });
      return mapMasterStore(updated);
    } catch (error) {
      this.rethrowNotFound(error, `Toko dengan id ${id} tidak ditemukan.`);
    }
  }

  async getSummary() {
    await Promise.all([this.releaseExpiredUsers(), this.releaseExpiredStores()]);
    const [kycGroups, userGroups, storeGroups] = await Promise.all([
      this.prisma.kycSubmission.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.user.groupBy({
        by: ['status'],
        where: { role: { not: UserRole.ADMIN } },
        _count: { _all: true },
      }),
      this.prisma.store.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);

    const kyc = formatKycCounts(kycGroups);
    const users = formatModerationCounts(userGroups);
    const stores = formatModerationCounts(storeGroups);
    return { kyc, users, stores, totalSuspended: users.suspended + stores.suspended };
  }

  async findUsers(query: QueryUsersDto) {
    await this.releaseExpiredUsers();
    const { page, limit, skip, take } = resolvePagination(query);
    const where = buildUserWhere(query, true);
    const countWhere = buildUserWhere(query, false);

    const [rows, total, grouped] = await Promise.all([
      this.prisma.user.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, select: MASTER_USER_SELECT }),
      this.prisma.user.count({ where }),
      this.prisma.user.groupBy({ by: ['status'], where: countWhere, _count: { _all: true } }),
    ]);

    return {
      ...buildPaginatedResponse(rows.map(mapMasterUser), total, page, limit),
      counts: formatModerationCounts(grouped),
    };
  }

  async findStores(query: QueryMasterDataDto) {
    await this.releaseExpiredStores();
    const { page, limit, skip, take } = resolvePagination(query);
    const where = buildStoreWhere(query, true);
    const countWhere = buildStoreWhere(query, false);

    const [rows, total, grouped] = await Promise.all([
      this.prisma.store.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, select: MASTER_STORE_SELECT }),
      this.prisma.store.count({ where }),
      this.prisma.store.groupBy({ by: ['status'], where: countWhere, _count: { _all: true } }),
    ]);

    return {
      ...buildPaginatedResponse(rows.map(mapMasterStore), total, page, limit),
      counts: formatModerationCounts(grouped),
    };
  }

  suspendUser(id: string, dto: SuspendEntityDto) {
    return this.updateUserModeration(id, buildSuspendPayload(dto));
  }

  activateUser(id: string) {
    return this.updateUserModeration(id, ACTIVE_MODERATION);
  }

  async removeUser(id: string) {
    const user = await this.ensureModerableUser(id);
    try {
      await this.prisma.$transaction(async (tx) => {
        await tx.store.deleteMany({ where: { ownerId: id } });
        await tx.user.delete({ where: { id } });
      });
      return { deleted: true, id: user.id, fullName: user.fullName };
    } catch (error) {
      this.rethrowNotFound(error, `Pengguna dengan id ${id} tidak ditemukan.`);
    }
  }

  suspendStore(id: string, dto: SuspendEntityDto) {
    return this.updateStoreModeration(id, { ...buildSuspendPayload(dto), isActive: false });
  }

  activateStore(id: string) {
    return this.updateStoreModeration(id, { ...ACTIVE_MODERATION, isActive: true });
  }

  async removeStore(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const store = await tx.store.findUnique({
        where: { id },
        select: { id: true, name: true, ownerId: true, owner: { select: { role: true } } },
      });
      if (!store) throw new NotFoundException(`Toko dengan id ${id} tidak ditemukan.`);
      await tx.store.delete({ where: { id } });

      const remaining = await tx.store.count({ where: { ownerId: store.ownerId } });
      if (remaining === 0 && store.owner.role === UserRole.SELLER) {
        await tx.user.update({ where: { id: store.ownerId }, data: { role: UserRole.BUYER } });
      }
      return { deleted: true, id: store.id, name: store.name };
    });
  }
}
