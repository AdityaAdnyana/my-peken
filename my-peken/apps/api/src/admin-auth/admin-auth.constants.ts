import type { ConfigService } from '@nestjs/config';
import type { UserRole } from '../generated/prisma/client.js';

export const ADMIN_JWT_STRATEGY = 'admin-jwt';
export const DEFAULT_JWT_EXPIRES_SECONDS = 86400;

export interface AdminJwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
}

export function resolveJwtSecret(config: ConfigService): string {
  const secret = config.get<string>('JWT_SECRET')?.trim();
  if (secret) return secret;
  if (config.get<string>('NODE_ENV') === 'production') {
    throw new Error('JWT_SECRET wajib diatur pada environment production.');
  }
  return 'mypeken-admin-dev-secret-key';
}

export function resolveJwtExpiresSeconds(config: ConfigService): number {
  const raw = Number(config.get<string>('JWT_EXPIRES_SECONDS'));
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_JWT_EXPIRES_SECONDS;
}
