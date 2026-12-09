import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ClientGrpc, MicroserviceOptions } from '@nestjs/microservices';
import { firstValueFrom, Subject, tap, toArray } from 'rxjs';
import {
  CHAT_SERVICE_NAME,
  GRPC_CLIENT_TOKEN,
  grpcClientOptions,
  PRODUCT_SERVICE_NAME,
} from './common/grpc.options';
import {
  ChatMessage,
  ChatServiceClient,
} from './common/interfaces/chat.interface';
import { ProductServiceClient } from './common/interfaces/product.interface';
import { ServerModule } from './server/server.module';
import { ClientModule } from './client/client.module';

async function runVerification() {
  // 1. Start the NestJS gRPC server
  const serverApp = await NestFactory.createMicroservice<MicroserviceOptions>(
    ServerModule,
    grpcClientOptions,
  );
  await serverApp.listen();
  console.log('[OK] gRPC server started');

  // 2. Initialize the NestJS client application context (no HTTP port needed)
  const clientApp = await NestFactory.createApplicationContext(ClientModule);
  const grpcClient = clientApp.get<ClientGrpc>(GRPC_CLIENT_TOKEN);
  const productService =
    grpcClient.getService<ProductServiceClient>(PRODUCT_SERVICE_NAME);
  const chatService =
    grpcClient.getService<ChatServiceClient>(CHAT_SERVICE_NAME);

  try {
    // 3. Test Unary call: FindOne
    const product1 = await firstValueFrom(productService.findOne({ id: 1 }));
    console.log('[OK] FindOne(1):', product1);

    // 4. Test Unary call: CreateProduct
    const created = await firstValueFrom(
      productService.createProduct({ name: 'Monitor 4K', price: 2199.0 }),
    );
    console.log('[OK] CreateProduct:', created);

    // 5. Test Server Streaming call: FindAll
    const allProducts = await firstValueFrom(
      productService.findAll({}).pipe(toArray()),
    );
    console.log('[OK] FindAll (stream):', allProducts);

    // 6. Test gRPC NOT_FOUND error handling
    try {
      await firstValueFrom(productService.findOne({ id: 999 }));
      throw new Error('Expected a NOT_FOUND error for id 999');
    } catch (err: any) {
      if (err?.code === 5) {
        console.log('[OK] NOT_FOUND error handled properly:', err.details);
      } else {
        throw err;
      }
    }

    // 7. Test Bidirectional Streaming: Chat
    const outgoing$ = new Subject<ChatMessage>();
    const incoming$ = chatService.chat(outgoing$.asObservable());

    const repliesPromise = firstValueFrom(
      incoming$.pipe(
        tap((reply) =>
          console.log(`[Client Chat] Received from ${reply.sender}: ${reply.text}`),
        ),
        toArray(),
      ),
    );

    outgoing$.next({
      sender: 'Alice',
      text: 'Hello server!',
      timestamp: new Date().toISOString(),
    });
    outgoing$.next({
      sender: 'Alice',
      text: 'How are you doing?',
      timestamp: new Date().toISOString(),
    });
    outgoing$.complete();

    const replies = await repliesPromise;
    console.log(`[OK] Chat (bidirectional stream): ${replies.length} replies received`);
  } finally {
    await clientApp.close();
    await serverApp.close();
    console.log('[OK] Server and client shut down');
  }
}

runVerification().catch((err) => {
  console.error('[ERROR]', err);
  process.exit(1);
});
