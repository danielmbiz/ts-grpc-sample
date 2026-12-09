import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { GRPC_CLIENT_TOKEN, grpcClientOptions } from '../common/grpc.options';
import { ProductClientController } from './product-client.controller';

@Module({
  imports: [
    ClientsModule.register([
      {
        name: GRPC_CLIENT_TOKEN,
        ...grpcClientOptions,
      },
    ]),
  ],
  controllers: [ProductClientController],
})
export class ClientModule {}
