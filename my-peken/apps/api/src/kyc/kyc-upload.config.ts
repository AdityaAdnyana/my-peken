import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface.js';
import { randomBytes } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { diskStorage } from 'multer';

const UPLOAD_DIR = join(process.cwd(), 'uploads', 'kyc');
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export interface KycUploadedFiles {
  logoToko?: Express.Multer.File[];
  fotoKtp?: Express.Multer.File[];
  selfieKtp?: Express.Multer.File[];
}

export const KYC_UPLOAD_FIELDS = [
  { name: 'logoToko', maxCount: 1 },
  { name: 'fotoKtp', maxCount: 1 },
  { name: 'selfieKtp', maxCount: 1 },
];

export const kycUploadOptions: MulterOptions = {
  storage: diskStorage({
    destination: (_req, _file, cb) => {
      mkdirSync(UPLOAD_DIR, { recursive: true });
      cb(null, UPLOAD_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = extname(file.originalname).toLowerCase() || '.jpg';
      const suffix = randomBytes(4).toString('hex');
      cb(null, `${file.fieldname}-${Date.now()}-${suffix}${ext}`);
    },
  }),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new BadRequestException('Format file harus JPG, PNG, atau WEBP.'),
        false,
      );
      return;
    }
    cb(null, true);
  },
};
