import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ClientModule } from './client.module';

async function bootstrap() {
  const app = await NestFactory.create(ClientModule);
  const port = Number(process.env.PORT) || 3000;

  await app.listen(port);
  console.log(`HTTP client (gRPC Gateway) running at http://127.0.0.1:${port}`);
}

bootstrap();
