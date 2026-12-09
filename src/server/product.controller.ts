import { Controller } from '@nestjs/common';
import { GrpcMethod, RpcException } from '@nestjs/microservices';
import { status } from '@grpc/grpc-js';
import { from, Observable } from 'rxjs';
import { PRODUCT_SERVICE_NAME } from '../common/grpc.options';
import {
  CreateProductRequest,
  Empty,
  Product,
  ProductById,
} from '../common/interfaces/product.interface';
import { ProductService } from './product.service';

@Controller()
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @GrpcMethod(PRODUCT_SERVICE_NAME, 'FindOne')
  findOne(data: ProductById): Product {
    const product = this.productService.findOne(data.id);

    if (!product) {
      throw new RpcException({
        code: status.NOT_FOUND,
        message: `Product with id ${data.id} not found`,
      });
    }

    return product;
  }

  @GrpcMethod(PRODUCT_SERVICE_NAME, 'CreateProduct')
  createProduct(data: CreateProductRequest): Product {
    return this.productService.create(data);
  }

  @GrpcMethod(PRODUCT_SERVICE_NAME, 'FindAll')
  findAll(_data: Empty): Observable<Product> {
    // For Server Streaming, returning an Observable makes NestJS emit
    // each item as a message on the gRPC stream.
    return from(this.productService.findAll());
  }
}
