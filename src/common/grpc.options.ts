import { GrpcOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

export const PRODUCT_PACKAGE_NAME = 'product';
export const PRODUCT_SERVICE_NAME = 'ProductService';
export const CHAT_SERVICE_NAME = 'ChatService';
export const GRPC_CLIENT_TOKEN = 'PRODUCT_GRPC_PACKAGE';

export const grpcClientOptions: GrpcOptions = {
  transport: Transport.GRPC,
  options: {
    url: process.env.GRPC_URL || '127.0.0.1:50051',
    package: PRODUCT_PACKAGE_NAME,
    protoPath: join(__dirname, '../../proto/product.proto'),
  },
};
