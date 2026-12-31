import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { buildPaginatedResponse, resolvePagination } from '../common/utils/pagination.util.js';
import { KycStatus, ModerationStatus, UserRole } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateKycDto } from './dto/create-kyc.dto.js';
import type { QueryKycDto } from './dto/query-kyc.dto.js';
import type { RejectKycDto } from './dto/reject-kyc.dto.js';
import {
  buildApprovedStoreData,
  buildCreateKycData,
  buildKycWhere,
  formatKycCounts,
  KYC_APPROVE_SELECT,
  KYC_SELECT,
  mapKycSubmission,
  slugifyStoreName,
} from './kyc.mapper.js';
import type { KycUploadedFiles } from './kyc-upload.config.js';

@Injectable()
export class KycService {
  constructor(private readonly prisma: PrismaService) {}

  private resolveImageUrl(
    file: Express.Multer.File | undefined,
    fallback: string | undefined,
    label: string,
  ): string {
    if (file) return `/uploads/kyc/${file.filename}`;
    const clean = fallback?.trim();
    if (clean) return clean;
    throw new BadRequestException(`${label} wajib diunggah.`);
  }

  private ensurePending<T extends { status: KycStatus }>(kyc: T | null, id: string): T {
    if (!kyc) throw new NotFoundException(`Pengajuan KYC dengan id ${id} tidak ditemukan.`);
    if (kyc.status !== KycStatus.PENDING) {
      throw new BadRequestException('Pengajuan KYC ini sudah diproses sebelumnya.');
    }
    return kyc;
  }

  private async ensureEligibleSeller(
    user: { id: string; role: UserRole; status: ModerationStatus; suspendedUntil: Date | null } | null,
  ): Promise<void> {
    if (!user) throw new NotFoundException('Pengguna tidak ditemukan.');
    if (user.role === UserRole.ADMIN) {
      throw new BadRequestException('Akun admin tidak dapat mendaftar sebagai toko.');
    }
    if (user.status === ModerationStatus.ACTIVE) return;
    const isExpired =
      user.status === ModerationStatus.SUSPENDED_TEMPORARY &&
      user.suspendedUntil &&
      user.suspendedUntil <= new Date();
    if (isExpired) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { status: ModerationStatus.ACTIVE, suspendedUntil: null, suspendReason: null },
      });
      return;
    }
    throw new ForbiddenException('Akun Anda sedang disuspend dan tidak dapat mengajukan pendaftaran toko.');
  }

  async submit(userId: string, dto: CreateKycDto, files?: KycUploadedFiles) {
    const [user, activeKyc] = await Promise.all([
      this.prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, role: true, status: true, suspendedUntil: true },
      }),
      this.prisma.kycSubmission.findFirst({
        where: {
          userId,
          OR: [{ status: KycStatus.PENDING }, { status: KycStatus.APPROVED, storeId: { not: null } }],
        },
        select: { id: true, status: true },
      }),
    ]);

    await this.ensureEligibleSeller(user);
    if (activeKyc) {
      throw new ConflictException(
        activeKyc.status === KycStatus.APPROVED
          ? 'Toko Anda sudah diverifikasi dan aktif.'
          : 'Pengajuan KYC Anda masih menunggu verifikasi admin.',
      );
    }

    const urls = {
      logoUrl: this.resolveImageUrl(files?.logoToko?.[0], dto.logoUrl, 'Logo toko'),
      ktpUrl: this.resolveImageUrl(files?.fotoKtp?.[0], dto.ktpUrl, 'Foto KTP'),
      selfieKtpUrl: this.resolveImageUrl(files?.selfieKtp?.[0], dto.selfieKtpUrl, 'Foto selfie KTP'),
    };
    const created = await this.prisma.kycSubmission.create({
      data: buildCreateKycData(userId, dto, urls),
      select: KYC_SELECT,
    });
    return mapKycSubmission(created);
  }

  async findMine(userId: string) {
    const row = await this.prisma.kycSubmission.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: KYC_SELECT,
    });
    return { submitted: Boolean(row), submission: row ? mapKycSubmission(row) : null };
  }

  async findAll(query: QueryKycDto) {
    const { page, limit, skip, take } = resolvePagination(query);
    const where = buildKycWhere(query, true);
    const countWhere = buildKycWhere(query, false);

    const [rows, total, grouped] = await Promise.all([
      this.prisma.kycSubmission.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take, select: KYC_SELECT }),
      this.prisma.kycSubmission.count({ where }),
      this.prisma.kycSubmission.groupBy({ by: ['status'], where: countWhere, _count: { _all: true } }),
    ]);

    return {
      ...buildPaginatedResponse(rows.map(mapKycSubmission), total, page, limit),
      counts: formatKycCounts(grouped),
    };
  }

  async findOne(id: string) {
    const row = await this.prisma.kycSubmission.findUnique({ where: { id }, select: KYC_SELECT });
    if (!row) throw new NotFoundException(`Pengajuan KYC dengan id ${id} tidak ditemukan.`);
    return mapKycSubmission(row);
  }

  async approve(id: string, adminId?: string) {
    const reviewedById = adminId ?? null;

    return this.prisma.$transaction(async (tx) => {
      const kyc = this.ensurePending(
        await tx.kycSubmission.findUnique({ where: { id }, select: KYC_APPROVE_SELECT }),
        id,
      );
      const baseSlug = slugifyStoreName(kyc.storeName);
      const existsSlug = await tx.store.findUnique({ where: { slug: baseSlug }, select: { id: true } });
      const slug = existsSlug ? `${baseSlug}-${randomBytes(2).toString('hex')}` : baseSlug;

      const store = await tx.store.create({
        data: buildApprovedStoreData(kyc, slug),
        select: { id: true },
      });
      await tx.user.update({ where: { id: kyc.userId }, data: { role: UserRole.SELLER, city: kyc.city } });

      const updated = await tx.kycSubmission.update({
        where: { id },
        data: {
          status: KycStatus.APPROVED,
          storeId: store.id,
          rejectionReason: null,
          reviewedById,
          reviewedAt: new Date(),
        },
        select: KYC_SELECT,
      });
      return mapKycSubmission(updated);
    });
  }

  async reject(id: string, dto: RejectKycDto, adminId?: string) {
    const reviewedById = adminId ?? null;
    this.ensurePending(
      await this.prisma.kycSubmission.findUnique({ where: { id }, select: { id: true, status: true } }),
      id,
    );

    const updated = await this.prisma.kycSubmission.update({
      where: { id },
      data: {
        status: KycStatus.REJECTED,
        rejectionReason: dto.reason.trim(),
        reviewedById,
        reviewedAt: new Date(),
      },
      select: KYC_SELECT,
    });
    return mapKycSubmission(updated);
  }
}
