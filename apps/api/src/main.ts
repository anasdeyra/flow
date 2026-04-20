import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { log } from "@flow/core";
import { env } from "@flow/env";
console.log(env);

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global prefix for all routes
  app.setGlobalPrefix("api");

  // Enable CORS for the frontend origin
  app.enableCors({
    origin: [env.VITE_FRONTEND_URL],
    credentials: true,
  });

  const port = env.PORT;
  await app.listen(port);

  log(`Server running in ${env.NODE_ENV} mode on http://localhost:${port}/api`);
}

bootstrap();
