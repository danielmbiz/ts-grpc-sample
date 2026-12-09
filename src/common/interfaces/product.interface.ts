import { Observable } from 'rxjs';

export interface Empty {}

export interface ProductById {
  id: number;
}

export interface CreateProductRequest {
  name: string;
  price: number;
}

export interface Product {
  id: number;
  name: string;
  price: number;
}

/**
 * TypeScript interface mirroring the methods defined in `proto/product.proto`.
 * In the NestJS client, `ClientGrpc.getService<ProductServiceClient>('ProductService')`
 * returns methods that yield an `Observable`.
 */
export interface ProductServiceClient {
  findOne(data: ProductById): Observable<Product>;
  createProduct(data: CreateProductRequest): Observable<Product>;
  findAll(data: Empty): Observable<Product>;
}
