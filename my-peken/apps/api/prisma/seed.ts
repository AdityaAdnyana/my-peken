import 'dotenv/config';
import * as bcrypt from 'bcrypt';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import {
  buildSeedKycs,
  buildSeedStores,
  buildSeedUsers,
} from './seed-data.js';

const SALT_ROUNDS = 10;

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminHash = await bcrypt.hash('admin123', SALT_ROUNDS);
  const userHash = await bcrypt.hash('user12345', SALT_ROUNDS);

  const users = new Map<string, string>();
  for (const row of buildSeedUsers(adminHash, userHash)) {
    const user = await prisma.user.upsert({
      where: { email: row.email },
      update: {},
      create: row,
    });
    users.set(user.email, user.id);
  }

  const stores = new Map<string, string>();
  for (const row of buildSeedStores(users)) {
    const store = await prisma.store.upsert({
      where: { slug: row.slug },
      update: {},
      create: row,
    });
    stores.set(store.slug, store.id);
  }

  for (const row of buildSeedKycs(users, stores)) {
    const existing = await prisma.kycSubmission.findFirst({
      where: { nik: row.nik },
      select: { id: true },
    });
    if (!existing) {
      await prisma.kycSubmission.create({ data: row });
    }
  }
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
