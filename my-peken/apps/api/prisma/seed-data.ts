import {
  KycStatus,
  ModerationStatus,
  UserRole,
} from '../src/generated/prisma/client.js';

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}

export function buildSeedUsers(adminHash: string, userHash: string) {
  const mk = (
    email: string,
    fullName: string,
    phone: string,
    city: string,
    role: UserRole,
    extra: Record<string, unknown> = {},
  ) => ({
    email,
    fullName,
    phone,
    city,
    passwordHash: role === UserRole.ADMIN ? adminHash : userHash,
    role,
    status: ModerationStatus.ACTIVE,
    ...extra,
  });

  return [
    mk('admin@mypeken.id', 'Administrator MyPeken', '08113900001', 'Denpasar', UserRole.ADMIN),
    mk('komang.ayu@mypeken.id', 'Ni Komang Ayu Lestari', '081238891201', 'Denpasar', UserRole.BUYER),
    mk('wayan.sudarma@mypeken.id', 'I Wayan Sudarma', '081337451908', 'Gianyar', UserRole.BUYER),
    mk('made.wirawan@mypeken.id', 'I Made Wirawan', '085792341180', 'Tabanan', UserRole.SELLER),
    mk('putu.sari@mypeken.id', 'Ni Putu Sari Dewi', '081999124451', 'Badung', UserRole.BUYER),
    mk('luh.diana@mypeken.id', 'Ni Luh Putu Diana', '081908761234', 'Denpasar', UserRole.SELLER),
    mk('rizky.pratama@mypeken.id', 'Rizky Pratama', '087811223344', 'Badung', UserRole.BUYER, {
      status: ModerationStatus.SUSPENDED_TEMPORARY,
      suspendedUntil: daysFromNow(7),
      suspendReason: 'Terindikasi spam laporan berulang.',
    }),
    mk('bagus.mahendra@mypeken.id', 'Bagus Mahendra', '081776655443', 'Badung', UserRole.SELLER),
  ];
}

export function buildSeedStores(users: Map<string, string>) {
  const base = { province: 'Provinsi Bali', processTimeEstimate: '1-2 hari' };
  return [
    {
      ...base,
      ownerId: users.get('made.wirawan@mypeken.id')!,
      name: 'Kopi Pupuan Asli Tabanan',
      slug: 'kopi-pupuan-asli-tabanan',
      description: 'Biji kopi robusta dan bubuk kopi sangrai petani Pupuan.',
      logoUrl: '/uploads/logo-kopi-pupuan.png',
      originAddress: 'Jl. Raya Pupuan KM 4, Tabanan',
      city: 'Tabanan',
      latitude: -8.3168,
      longitude: 115.0124,
      isActive: true,
      status: ModerationStatus.ACTIVE,
    },
    {
      ...base,
      ownerId: users.get('luh.diana@mypeken.id')!,
      name: 'Oleh-Oleh Bali Rahayu',
      slug: 'oleh-oleh-bali-rahayu',
      description: 'Aneka pie susu, kacang disco, dan camilan khas Bali.',
      logoUrl: '/uploads/logo-bali-rahayu.png',
      originAddress: 'Jl. Teuku Umar No. 22, Denpasar Barat',
      city: 'Denpasar',
      latitude: -8.6712,
      longitude: 115.2095,
      isActive: true,
      status: ModerationStatus.ACTIVE,
    },
    {
      ...base,
      ownerId: users.get('bagus.mahendra@mypeken.id')!,
      name: 'Warung Snack Murah Badung',
      slug: 'warung-snack-murah-badung',
      description: 'Camilan rumahan dan keripik pedas area Badung.',
      logoUrl: '/uploads/logo-snack-badung.png',
      originAddress: 'Jl. Raya Kerobokan No. 9, Kuta Utara, Badung',
      city: 'Badung',
      latitude: -8.6512,
      longitude: 115.1645,
      isActive: false,
      status: ModerationStatus.SUSPENDED_TEMPORARY,
      suspendedUntil: daysFromNow(14),
      suspendReason: 'Menjual produk kadaluarsa tanpa izin edar.',
    },
  ];
}

export function buildSeedKycs(
  users: Map<string, string>,
  stores: Map<string, string>,
) {
  const adminId = users.get('admin@mypeken.id')!;
  return [
    {
      userId: users.get('komang.ayu@mypeken.id')!,
      storeName: 'Warung Sambal Bongkot Bu Komang',
      phone: '081238891201',
      description: 'Aneka sambal khas Bali buatan rumahan tanpa pengawet.',
      nik: '5171024805920003',
      bankName: 'Bank BPD Bali',
      bankAccountNumber: '0110202088123',
      bankAccountHolder: 'Ni Komang Ayu Lestari',
      city: 'Denpasar',
      address: 'Jl. Tukad Yeh Aya No. 45, Panjer, Denpasar Selatan',
      latitude: -8.6783,
      longitude: 115.2287,
      logoUrl: '/uploads/logo-sambal-bu-komang.png',
      ktpUrl: '/uploads/ktp-ni-komang-ayu.jpg',
      selfieKtpUrl: '/uploads/selfie-ktp-ni-komang.jpg',
      status: KycStatus.PENDING,
    },
    {
      userId: users.get('wayan.sudarma@mypeken.id')!,
      storeName: 'Kerajinan Anyaman Bambu Ubud',
      phone: '081337451908',
      description: 'Produk kerajinan anyaman bambu asli pengrajin Gianyar.',
      nik: '5104051408880001',
      bankName: 'Bank Central Asia (BCA)',
      bankAccountNumber: '7720918445',
      bankAccountHolder: 'I Wayan Sudarma',
      city: 'Gianyar',
      address: 'Br. Kutuh Kaja, Petulu, Ubud, Gianyar',
      latitude: -8.4961,
      longitude: 115.2742,
      logoUrl: '/uploads/logo-anyaman-ubud.png',
      ktpUrl: '/uploads/ktp-wayan-sudarma.jpg',
      selfieKtpUrl: '/uploads/selfie-wayan-sudarma.jpg',
      status: KycStatus.PENDING,
    },
    {
      userId: users.get('made.wirawan@mypeken.id')!,
      storeId: stores.get('kopi-pupuan-asli-tabanan')!,
      storeName: 'Kopi Pupuan Asli Tabanan',
      phone: '085792341180',
      description: 'Biji kopi robusta dan bubuk kopi sangrai petani Pupuan.',
      nik: '5102072203900002',
      bankName: 'Bank Rakyat Indonesia (BRI)',
      bankAccountNumber: '001701044219502',
      bankAccountHolder: 'I Made Wirawan',
      city: 'Tabanan',
      address: 'Jl. Raya Pupuan KM 4, Tabanan',
      latitude: -8.3168,
      longitude: 115.0124,
      logoUrl: '/uploads/logo-kopi-pupuan.png',
      ktpUrl: '/uploads/ktp-made-wirawan.jpg',
      selfieKtpUrl: '/uploads/selfie-made-wirawan.jpg',
      status: KycStatus.APPROVED,
      reviewedById: adminId,
      reviewedAt: new Date(),
    },
    {
      userId: users.get('putu.sari@mypeken.id')!,
      storeName: 'Tenun Endek Canggu',
      phone: '081999124451',
      description: 'Kain tenun endek dan pakaian tradisional UMKM Badung.',
      nik: '5103065109950004',
      bankName: 'Bank Mandiri',
      bankAccountNumber: '1450012938471',
      bankAccountHolder: 'Putu Adi Pratama',
      city: 'Badung',
      address: 'Jl. Raya Canggu No. 18, Kuta Utara, Badung',
      latitude: -8.6478,
      longitude: 115.1385,
      logoUrl: '/uploads/logo-tenun-canggu.png',
      ktpUrl: '/uploads/ktp-putu-sari.jpg',
      selfieKtpUrl: '/uploads/selfie-putu-sari.jpg',
      status: KycStatus.REJECTED,
      rejectionReason: 'Nama pemilik rekening bank tidak sesuai dengan nama pada KTP.',
      reviewedById: adminId,
      reviewedAt: new Date(),
    },
  ];
}
