import { ConfigService } from '@nestjs/config';

// Token imzalama anahtarı yalnızca .env'den okunur; tanımlı değilse uygulama başlamaz.
export function getJwtSecret(configService: ConfigService): string {
  const secret = configService.get<string>('JWT_SECRET');
  if (!secret) {
    throw new Error(
      'JWT_SECRET tanımlı değil. backend/.env dosyasına ekleyin (bkz. .env.example).',
    );
  }
  return secret;
}
