import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { log } from '@flow/core';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global prefix for all routes
  app.setGlobalPrefix('api');

  // Use 3003 as a stable fallback to avoid EADDRINUSE conflicts
  const port = process.env.PORT ?? 3003;
  await app.listen(port);

  log(`Server running on http://localhost:${port}/api`);
}

bootstrap();
