import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateCategoryDto } from './dto/create-category.dto.js';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    const name = dto.name.trim();
    const slug = dto.slug.trim().toLowerCase();

    const existing = await this.prisma.category.findFirst({
      where: {
        OR: [{ slug }, { name: { equals: name, mode: 'insensitive' } }],
      },
      select: { id: true, name: true, slug: true },
    });

    if (existing) {
      throw new ConflictException(
        `Kategori dengan nama "${name}" atau slug "${slug}" sudah ada.`,
      );
    }

    const created = await this.prisma.category.create({
      data: {
        name,
        slug,
        description: dto.description?.trim() ?? null,
        icon: dto.icon?.trim() ?? null,
      },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
      },
    });

    return {
      ...created,
      productCount: 0,
    };
  }

  async findAll() {
    const categories = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        icon: true,
        _count: {
          select: {
            products: {
              where: { isActive: true },
            },
          },
        },
      },
    });

    return categories.map((category) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      icon: category.icon,
      productCount: category._count.products,
    }));
  }
}
