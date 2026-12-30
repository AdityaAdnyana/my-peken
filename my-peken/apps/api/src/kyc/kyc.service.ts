import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { KycStatus } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateKycDto, SARBAGITA_CITIES } from './dto/create-kyc.dto.js';
import { KYC_SELECT, mapKycSubmission } from './kyc.mapper.js';
import type { KycUploadedFiles } from './kyc-upload.config.js';

@Injectable()
export class KycService {
  constructor(private readonly prisma: PrismaService) {}

  private resolveImageUrl(
    file: Express.Multer.File | undefined,
    fallback: string | undefined,
    label: string,
  ): string {
    if (file) {
      return `/uploads/kyc/${file.filename}`;
    }
    const clean = fallback?.trim();
    if (clean) {
      return clean;
    }
    throw new BadRequestException(`${label} wajib diunggah.`);
  }

  async submit(
    userId: string,
    dto: CreateKycDto,
    files?: KycUploadedFiles,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('Pengguna tidak ditemukan.');
    }

    const activeKyc = await this.prisma.kycSubmission.findFirst({
      where: {
        userId,
        status: { in: [KycStatus.PENDING, KycStatus.APPROVED] },
      },
      select: { id: true, status: true },
    });

    if (activeKyc) {
      throw new ConflictException(
        activeKyc.status === KycStatus.APPROVED
          ? 'Toko Anda sudah diverifikasi dan aktif.'
          : 'Pengajuan KYC Anda masih menunggu verifikasi admin.',
      );
    }

    const logoUrl = this.resolveImageUrl(
      files?.logoToko?.[0],
      dto.logoUrl,
      'Logo toko',
    );
    const ktpUrl = this.resolveImageUrl(
      files?.fotoKtp?.[0],
      dto.ktpUrl,
      'Foto KTP',
    );
    const selfieKtpUrl = this.resolveImageUrl(
      files?.selfieKtp?.[0],
      dto.selfieKtpUrl,
      'Foto selfie KTP',
    );

    const created = await this.prisma.kycSubmission.create({
      data: {
        userId,
        storeName: dto.storeName.trim(),
        phone: dto.phone.trim(),
        description: dto.description.trim(),
        nik: dto.nik.trim(),
        bankName: dto.bankName.trim(),
        bankAccountNumber: dto.bankAccountNumber.trim(),
        bankAccountHolder: dto.bankAccountHolder.trim(),
        province: dto.province?.trim() || 'Provinsi Bali',
        city: dto.city,
        address: dto.address.trim(),
        latitude: dto.latitude ?? null,
        longitude: dto.longitude ?? null,
        isInSarbagita: SARBAGITA_CITIES.includes(dto.city),
        logoUrl,
        ktpUrl,
        selfieKtpUrl,
        status: KycStatus.PENDING,
      },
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

    return {
      submitted: Boolean(row),
      submission: row ? mapKycSubmission(row) : null,
    };
  }
}
