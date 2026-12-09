import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  controllers: [ProductController, ChatController],
  providers: [ProductService],
})
export class ServerModule {}
