import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { timingSafeEqual } from 'crypto';
import type { Request } from 'express';

// Bilgi tabanına yazma gibi yönetici işlemleri için: x-admin-key başlığı ADMIN_API_KEY ile eşleşmeli.
// ADMIN_API_KEY tanımlı değilse uç tamamen kapalıdır.
@Injectable()
export class AdminKeyGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.configService.get<string>('ADMIN_API_KEY');
    const provided = context.switchToHttp().getRequest<Request>().headers[
      'x-admin-key'
    ];

    if (!expected || typeof provided !== 'string') {
      throw new ForbiddenException('Bu işlem için yönetici anahtarı gerekli');
    }

    const a = Buffer.from(provided);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new ForbiddenException('Bu işlem için yönetici anahtarı gerekli');
    }
    return true;
  }
}
