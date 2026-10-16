import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // whitelist: DTO'da tanımlı olmayan alanlar (ör. lastAnalysisScore, badges, user) gövdeden atılır
  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  app.use(cookieParser());

  app.enableCors({
    origin: true,
    credentials: true, // Frontend'den cookie gönderilip alınmasına izin verir
  });

  await app.listen(process.env.PORT ?? 3000, '0.0.0.0');
}
bootstrap();
