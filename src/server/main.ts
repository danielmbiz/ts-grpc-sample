import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions } from '@nestjs/microservices';
import { grpcClientOptions } from '../common/grpc.options';
import { ServerModule } from './server.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    ServerModule,
    grpcClientOptions,
  );

  await app.listen();
  console.log(
    `gRPC server running at ${grpcClientOptions.options?.url ?? '127.0.0.1:50051'}`,
  );
}

bootstrap();
