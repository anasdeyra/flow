import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { log } from "@flow/core";
import { env } from "./env";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global prefix for all routes
  app.setGlobalPrefix("api");

  const port = env.PORT;
  await app.listen(port);

  log(`Server running in ${env.NODE_ENV} mode on http://localhost:${port}/api`);
}

bootstrap();
