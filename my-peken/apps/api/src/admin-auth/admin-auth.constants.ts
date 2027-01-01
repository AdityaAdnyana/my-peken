import type { UserRole } from '../generated/prisma/client.js';

export {
  DEFAULT_JWT_EXPIRES_SECONDS,
  resolveJwtExpiresSeconds,
  resolveJwtSecret,
} from '../common/utils/jwt-config.util.js';

export const ADMIN_JWT_STRATEGY = 'admin-jwt';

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
