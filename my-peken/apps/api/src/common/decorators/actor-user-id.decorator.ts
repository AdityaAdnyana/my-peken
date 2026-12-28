import {
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import type { Request } from 'express';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface ActorUserIdOptions {
  required?: boolean;
}

export const ActorUserId = createParamDecorator(
  (
    options: ActorUserIdOptions | undefined,
    ctx: ExecutionContext,
  ): string | undefined => {
    const required = options?.required ?? true;
    const request = ctx.switchToHttp().getRequest<Request>();
    const rawHeader = request.headers['x-user-id'];
    const headerValue = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;
    const normalized = headerValue?.trim();

    if (!normalized) {
      if (required) {
        throw new BadRequestException(
          'Header x-user-id wajib diisi dengan UUID pengguna yang valid.',
        );
      }
      return undefined;
    }

    if (!UUID_REGEX.test(normalized)) {
      throw new BadRequestException(
        'Header x-user-id harus berupa UUID yang valid.',
      );
    }

    return normalized;
  },
);
