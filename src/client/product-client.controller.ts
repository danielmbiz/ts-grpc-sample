import {
  Body,
  Controller,
  Get,
  Inject,
  NotFoundException,
  OnModuleInit,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { firstValueFrom, toArray } from 'rxjs';
import {
  GRPC_CLIENT_TOKEN,
  PRODUCT_SERVICE_NAME,
} from '../common/grpc.options';
import {
  CreateProductRequest,
  Product,
  ProductServiceClient,
} from '../common/interfaces/product.interface';

@Controller('products')
export class ProductClientController implements OnModuleInit {
  private productService: ProductServiceClient;

  constructor(
    @Inject(GRPC_CLIENT_TOKEN) private readonly client: ClientGrpc,
  ) { }

  onModuleInit() {
    this.productService =
      this.client.getService<ProductServiceClient>(PRODUCT_SERVICE_NAME);
  }

  @Get()
  async findAll(): Promise<Product[]> {
    // FindAll returns a stream of Product; toArray() collects all emitted items.
    return firstValueFrom(this.productService.findAll({}).pipe(toArray()));
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    try {
      return await firstValueFrom(this.productService.findOne({ id }));
    } catch (error: any) {
      if (error?.code === status.NOT_FOUND) {
        throw new NotFoundException(error.details || 'Product not found');
      }

      throw error;
    }
  }

  @Post()
  async create(@Body() body: CreateProductRequest): Promise<Product> {
    return firstValueFrom(
      this.productService.createProduct({
        name: body.name,
        price: Number(body.price),
      }),
    );
  }
}
